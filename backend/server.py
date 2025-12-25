from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import random
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ==================== MODELS ====================

class UserCreate(BaseModel):
    firstName: str
    lastName: Optional[str] = ""
    age: int
    bloodStatus: Optional[str] = "Unknown"

class HouseScores(BaseModel):
    gryffindor: int = 0
    ravenclaw: int = 0
    hufflepuff: int = 0
    slytherin: int = 0

class WandData(BaseModel):
    wood: str
    core: str
    length: str
    flexibility: str
    description: str

class SortingComplete(BaseModel):
    userId: str
    house: str
    scores: HouseScores

class WandComplete(BaseModel):
    userId: str
    wand: WandData

class ClassComplete(BaseModel):
    userId: str
    className: str
    score: int
    maxScore: int = 10

class CardPurchase(BaseModel):
    userId: str
    packType: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    firstName: str
    lastName: str
    age: int
    bloodStatus: str
    house: Optional[str] = None
    houseScores: Optional[Dict] = None
    wand: Optional[Dict] = None
    year: int = 1
    housePoints: int = 0
    galleons: int = 50
    classesCompleted: int = 0
    created: str
    lastLogin: str
    lastClassDate: Optional[str] = None

# ==================== SORTING QUESTIONS ====================

SORTING_QUESTIONS = [
    {
        "question": "A classmate is being bullied. You:",
        "options": [
            {"text": "Confront the bully directly", "scores": {"gryffindor": 3, "hufflepuff": 1}},
            {"text": "Report to a professor", "scores": {"ravenclaw": 2, "hufflepuff": 3}},
            {"text": "Comfort the victim privately", "scores": {"ravenclaw": 1, "hufflepuff": 3}},
            {"text": "Gather evidence for revenge", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "You discover a secret passage in Hogwarts. You:",
        "options": [
            {"text": "Explore it immediately for adventure", "scores": {"gryffindor": 3}},
            {"text": "Research its history first", "scores": {"ravenclaw": 3}},
            {"text": "Tell your friends so you can explore together", "scores": {"hufflepuff": 3}},
            {"text": "Keep it secret for your own use", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "During a Quidditch match, your team is losing badly. You:",
        "options": [
            {"text": "Play even harder, never give up", "scores": {"gryffindor": 3}},
            {"text": "Analyze the opponents' strategy", "scores": {"ravenclaw": 3}},
            {"text": "Encourage your teammates", "scores": {"hufflepuff": 3}},
            {"text": "Consider bending the rules to win", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "You find a powerful magical artifact. You:",
        "options": [
            {"text": "Use it to protect others", "scores": {"gryffindor": 3}},
            {"text": "Study its properties carefully", "scores": {"ravenclaw": 3}},
            {"text": "Share it with trusted friends", "scores": {"hufflepuff": 3}},
            {"text": "Keep it hidden for when you need power", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "A professor offers extra credit for a dangerous task. You:",
        "options": [
            {"text": "Accept immediately - challenge is exciting", "scores": {"gryffindor": 3}},
            {"text": "Ask for more details before deciding", "scores": {"ravenclaw": 3}},
            {"text": "Only accept if you can bring a friend", "scores": {"hufflepuff": 3}},
            {"text": "Negotiate for better rewards first", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "You catch your best friend cheating on an exam. You:",
        "options": [
            {"text": "Confront them about doing the right thing", "scores": {"gryffindor": 3}},
            {"text": "Explain why cheating undermines learning", "scores": {"ravenclaw": 3}},
            {"text": "Help them study so they won't need to cheat", "scores": {"hufflepuff": 3}},
            {"text": "Keep quiet - loyalty to friends comes first", "scores": {"slytherin": 2, "hufflepuff": 1}}
        ]
    },
    {
        "question": "You're entering the Forbidden Forest. You bring:",
        "options": [
            {"text": "Your wand and courage", "scores": {"gryffindor": 3}},
            {"text": "A book of magical creatures", "scores": {"ravenclaw": 3}},
            {"text": "Your most trusted friend", "scores": {"hufflepuff": 3}},
            {"text": "A backup plan and escape route", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "You dream of being remembered for:",
        "options": [
            {"text": "Your heroic deeds", "scores": {"gryffindor": 3}},
            {"text": "Your brilliant discoveries", "scores": {"ravenclaw": 3}},
            {"text": "Your kindness and loyalty", "scores": {"hufflepuff": 3}},
            {"text": "Your power and influence", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "A dementor approaches. Your happiest memory is:",
        "options": [
            {"text": "A moment of triumph over adversity", "scores": {"gryffindor": 3}},
            {"text": "A moment of profound understanding", "scores": {"ravenclaw": 3}},
            {"text": "Time spent with loved ones", "scores": {"hufflepuff": 3}},
            {"text": "Achieving a long-held ambition", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "You're offered a position of power. You:",
        "options": [
            {"text": "Accept to use power for good", "scores": {"gryffindor": 2, "slytherin": 1}},
            {"text": "Consider if you're truly qualified", "scores": {"ravenclaw": 3}},
            {"text": "Decline unless your team supports it", "scores": {"hufflepuff": 3}},
            {"text": "Accept - power is meant to be wielded", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "Your favorite class would be:",
        "options": [
            {"text": "Defense Against the Dark Arts", "scores": {"gryffindor": 3}},
            {"text": "Ancient Runes or Arithmancy", "scores": {"ravenclaw": 3}},
            {"text": "Herbology or Care of Magical Creatures", "scores": {"hufflepuff": 3}},
            {"text": "Potions or Dark Arts history", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "You find a Time-Turner. You use it to:",
        "options": [
            {"text": "Prevent a tragedy", "scores": {"gryffindor": 3}},
            {"text": "Attend more classes", "scores": {"ravenclaw": 3}},
            {"text": "Spend more time with friends", "scores": {"hufflepuff": 3}},
            {"text": "Gain an advantage in your plans", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "The Mirror of Erised shows you:",
        "options": [
            {"text": "Yourself as a hero saving others", "scores": {"gryffindor": 3}},
            {"text": "Yourself unlocking ancient mysteries", "scores": {"ravenclaw": 3}},
            {"text": "Yourself surrounded by friends and family", "scores": {"hufflepuff": 3}},
            {"text": "Yourself at the peak of success", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "A younger student asks for help with homework. You:",
        "options": [
            {"text": "Help them tackle the hardest problems", "scores": {"gryffindor": 2, "hufflepuff": 1}},
            {"text": "Teach them the underlying concepts", "scores": {"ravenclaw": 3}},
            {"text": "Gladly spend time helping them learn", "scores": {"hufflepuff": 3}},
            {"text": "Help if there's something in it for you", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "You witness an injustice. You:",
        "options": [
            {"text": "Stand up immediately, regardless of risk", "scores": {"gryffindor": 3}},
            {"text": "Document it and find the right authority", "scores": {"ravenclaw": 3}},
            {"text": "Rally others to support the victim", "scores": {"hufflepuff": 3}},
            {"text": "Wait for the right moment to act", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "Your ideal magical career would be:",
        "options": [
            {"text": "Auror or Dragon Tamer", "scores": {"gryffindor": 3}},
            {"text": "Researcher or Professor", "scores": {"ravenclaw": 3}},
            {"text": "Healer or Magical Creature Caretaker", "scores": {"hufflepuff": 3}},
            {"text": "Minister of Magic or Entrepreneur", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "You're given Veritaserum and asked your greatest weakness. You say:",
        "options": [
            {"text": "I act before thinking sometimes", "scores": {"gryffindor": 3}},
            {"text": "I overthink and hesitate", "scores": {"ravenclaw": 3}},
            {"text": "I trust people too easily", "scores": {"hufflepuff": 3}},
            {"text": "I have difficulty showing vulnerability", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "You receive a mysterious letter with a dangerous mission. You:",
        "options": [
            {"text": "Accept the challenge head-on", "scores": {"gryffindor": 3}},
            {"text": "Investigate who sent it first", "scores": {"ravenclaw": 3}},
            {"text": "Consult with friends before deciding", "scores": {"hufflepuff": 3}},
            {"text": "Consider what's in it for you", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "You're locked in a room with three doors. You choose:",
        "options": [
            {"text": "The door with sounds of battle", "scores": {"gryffindor": 3}},
            {"text": "The door with ancient inscriptions", "scores": {"ravenclaw": 3}},
            {"text": "The door with sounds of laughter", "scores": {"hufflepuff": 3}},
            {"text": "The door that promises power", "scores": {"slytherin": 3}}
        ]
    },
    {
        "question": "What quality do you most value in yourself?",
        "options": [
            {"text": "Courage and determination", "scores": {"gryffindor": 3}},
            {"text": "Intelligence and creativity", "scores": {"ravenclaw": 3}},
            {"text": "Loyalty and kindness", "scores": {"hufflepuff": 3}},
            {"text": "Ambition and resourcefulness", "scores": {"slytherin": 3}}
        ]
    }
]

# ==================== WAND DATA ====================

WAND_WOODS = {
    "Holly": {"traits": ["bravery", "protection"], "description": "Holly is a rare wand wood, ideal for those on dangerous yet noble quests. It often chooses those with protective instincts."},
    "Vine": {"traits": ["wisdom", "depth"], "description": "Vine wands are attracted to personalities with hidden depths, seeking those who are not what they appear."},
    "Yew": {"traits": ["power", "ambition"], "description": "Yew wands are rare and notorious for their power in dueling. They choose witches and wizards of fierce protection."},
    "Willow": {"traits": ["healing", "potential"], "description": "Willow wands often choose those with hidden potential, drawn to those who have some insecurity."},
    "Oak": {"traits": ["strength", "loyalty"], "description": "Oak wands demand partners of strength, courage, and fidelity. They are loyal to their owners."},
    "Ash": {"traits": ["stubbornness", "loyalty"], "description": "Ash wands cleave to their true owner and should not be passed on. They are loyal to the point of stubbornness."},
    "Hawthorn": {"traits": ["complexity", "conflict"], "description": "Hawthorn wands are suited to healing magic but also excel at curses. They seek complex owners."},
    "Elder": {"traits": ["power", "destiny"], "description": "The rarest wand wood, Elder wands are highly magical and choose masters marked for special destinies."},
    "Ebony": {"traits": ["conviction", "courage"], "description": "Ebony wands choose those with the courage to be themselves, comfortable with their identity."},
    "Cherry": {"traits": ["power", "discipline"], "description": "Cherry wands possess truly lethal power when paired with a dragon heartstring core."},
    "Rowan": {"traits": ["protection", "clear-head"], "description": "Rowan is favored for protective magic and never chooses dark witches or wizards."},
    "Cypress": {"traits": ["nobility", "sacrifice"], "description": "Cypress wands find their heroes among those who are prepared to die for their beliefs."},
    "Dogwood": {"traits": ["mischief", "fun"], "description": "Dogwood wands are quirky and mischievous, refusing to perform non-verbal spells."},
    "Pine": {"traits": ["independence", "mystery"], "description": "Pine wands enjoy being used creatively and adapt readily to new methods and spells."}
}

WAND_CORES = {
    "Phoenix Feather": {"traits": ["independence", "power"], "description": "Phoenix feathers are capable of the greatest range of magic. They can be temperamental."},
    "Dragon Heartstring": {"traits": ["ambition", "learning"], "description": "Dragon heartstrings produce powerful wands that learn quickly and bond strongly to their first owner."},
    "Unicorn Hair": {"traits": ["loyalty", "consistency"], "description": "Unicorn hair produces the most consistent magic, rarely fluctuating or blocking."}
}

WAND_FLEXIBILITIES = ["Unyielding", "Rigid", "Solid", "Slightly Springy", "Supple", "Pliant"]

# ==================== CLASS QUESTIONS ====================

CLASS_QUESTIONS = {
    "Potions": [
        {"question": "What is the main ingredient in Polyjuice Potion?", "options": ["Lacewing flies", "Boomslang skin", "Hair of the person you want to become", "Knotgrass"], "answer": 2},
        {"question": "What potion makes the drinker lucky?", "options": ["Amortentia", "Felix Felicis", "Veritaserum", "Wolfsbane"], "answer": 1},
        {"question": "What does Amortentia smell like?", "options": ["Roses only", "Whatever attracts the smeller", "Nothing at all", "Sulphur"], "answer": 1},
        {"question": "What color is the Draught of Living Death?", "options": ["Clear", "Red", "Blue", "Black"], "answer": 0},
        {"question": "Which plant is used in the Wiggenweld Potion?", "options": ["Mandrake", "Gillyweed", "Dittany", "Horklump juice"], "answer": 3}
    ],
    "Transfiguration": [
        {"question": "What is the incantation to transform an animal into a water goblet?", "options": ["Vera Verto", "Avifors", "Draconifors", "Lapifors"], "answer": 0},
        {"question": "Who taught Transfiguration at Hogwarts?", "options": ["Professor Snape", "Professor McGonagall", "Professor Flitwick", "Professor Sprout"], "answer": 1},
        {"question": "What does an Animagus transform into?", "options": ["Any animal they choose", "A specific animal based on personality", "A magical creature", "A random animal"], "answer": 1},
        {"question": "What is required to become an Animagus?", "options": ["A spell only", "Potion and meditation", "Born with the ability", "Ministry approval only"], "answer": 1},
        {"question": "What's the spell to turn objects into birds?", "options": ["Avifors", "Draconifors", "Vera Verto", "Oppugno"], "answer": 0}
    ],
    "Defense Against the Dark Arts": [
        {"question": "What spell repels Dementors?", "options": ["Stupefy", "Expelliarmus", "Expecto Patronum", "Lumos"], "answer": 2},
        {"question": "What is the killing curse?", "options": ["Crucio", "Imperio", "Stupefy", "Avada Kedavra"], "answer": 3},
        {"question": "What creature is vulnerable to 'Riddikulus'?", "options": ["Dementor", "Boggart", "Werewolf", "Dragon"], "answer": 1},
        {"question": "What spell disarms an opponent?", "options": ["Stupefy", "Expelliarmus", "Petrificus Totalus", "Sectumsempra"], "answer": 1},
        {"question": "What protects against the Imperius Curse?", "options": ["Strong willpower", "A special potion", "Nothing", "A protective charm"], "answer": 0}
    ],
    "Herbology": [
        {"question": "What is dangerous about Mandrake roots?", "options": ["They're poisonous to touch", "Their cry is fatal when mature", "They bite", "They explode"], "answer": 1},
        {"question": "What plant allows breathing underwater?", "options": ["Gillyweed", "Mandrake", "Devil's Snare", "Mimbulus Mimbletonia"], "answer": 0},
        {"question": "What does Devil's Snare hate?", "options": ["Water", "Dark", "Sunlight and fire", "Cold"], "answer": 2},
        {"question": "Who teaches Herbology at Hogwarts?", "options": ["Professor McGonagall", "Professor Sprout", "Professor Snape", "Hagrid"], "answer": 1},
        {"question": "What does Mimbulus Mimbletonia squirt?", "options": ["Water", "Stinksap", "Poison", "Pollen"], "answer": 1}
    ]
}

# ==================== WIZARD CARDS ====================

WIZARD_CARDS = [
    # Legendary (5)
    {"id": "harry_potter", "name": "Harry Potter", "rarity": "legendary", "description": "The Boy Who Lived"},
    {"id": "hermione_granger", "name": "Hermione Granger", "rarity": "legendary", "description": "Brightest Witch of Her Age"},
    {"id": "albus_dumbledore", "name": "Albus Dumbledore", "rarity": "legendary", "description": "Greatest Wizard of Modern Times"},
    {"id": "voldemort", "name": "Lord Voldemort", "rarity": "legendary", "description": "The Dark Lord"},
    {"id": "merlin", "name": "Merlin", "rarity": "legendary", "description": "Most Famous Wizard of All Time"},
    # Epic (10)
    {"id": "severus_snape", "name": "Severus Snape", "rarity": "epic", "description": "Master of Potions"},
    {"id": "minerva_mcgonagall", "name": "Minerva McGonagall", "rarity": "epic", "description": "Transfiguration Master"},
    {"id": "sirius_black", "name": "Sirius Black", "rarity": "epic", "description": "The Prisoner of Azkaban"},
    {"id": "remus_lupin", "name": "Remus Lupin", "rarity": "epic", "description": "Defense Against Dark Arts"},
    {"id": "bellatrix_lestrange", "name": "Bellatrix Lestrange", "rarity": "epic", "description": "Most Loyal Death Eater"},
    {"id": "rubeus_hagrid", "name": "Rubeus Hagrid", "rarity": "epic", "description": "Keeper of Keys"},
    {"id": "dobby", "name": "Dobby", "rarity": "epic", "description": "Free Elf"},
    {"id": "neville_longbottom", "name": "Neville Longbottom", "rarity": "epic", "description": "Hero of Hogwarts"},
    {"id": "luna_lovegood", "name": "Luna Lovegood", "rarity": "epic", "description": "The Quibbler"},
    {"id": "draco_malfoy", "name": "Draco Malfoy", "rarity": "epic", "description": "Prince of Slytherin"},
    # Rare (15)
    {"id": "newt_scamander", "name": "Newt Scamander", "rarity": "rare", "description": "Magizoologist"},
    {"id": "nicolas_flamel", "name": "Nicolas Flamel", "rarity": "rare", "description": "Alchemist"},
    {"id": "godric_gryffindor", "name": "Godric Gryffindor", "rarity": "rare", "description": "Hogwarts Founder"},
    {"id": "salazar_slytherin", "name": "Salazar Slytherin", "rarity": "rare", "description": "Hogwarts Founder"},
    {"id": "rowena_ravenclaw", "name": "Rowena Ravenclaw", "rarity": "rare", "description": "Hogwarts Founder"},
    {"id": "helga_hufflepuff", "name": "Helga Hufflepuff", "rarity": "rare", "description": "Hogwarts Founder"},
    {"id": "ron_weasley", "name": "Ron Weasley", "rarity": "rare", "description": "The Loyal Friend"},
    {"id": "ginny_weasley", "name": "Ginny Weasley", "rarity": "rare", "description": "Quidditch Star"},
    {"id": "fred_weasley", "name": "Fred Weasley", "rarity": "rare", "description": "Weasleys' Wizard Wheezes"},
    {"id": "george_weasley", "name": "George Weasley", "rarity": "rare", "description": "Weasleys' Wizard Wheezes"},
    {"id": "cho_chang", "name": "Cho Chang", "rarity": "rare", "description": "Ravenclaw Seeker"},
    {"id": "cedric_diggory", "name": "Cedric Diggory", "rarity": "rare", "description": "Triwizard Champion"},
    {"id": "mad_eye_moody", "name": "Alastor Moody", "rarity": "rare", "description": "Legendary Auror"},
    {"id": "kingsley_shacklebolt", "name": "Kingsley Shacklebolt", "rarity": "rare", "description": "Minister of Magic"},
    {"id": "nymphadora_tonks", "name": "Nymphadora Tonks", "rarity": "rare", "description": "Metamorphmagus"},
    # Uncommon (20)
    {"id": "oliver_wood", "name": "Oliver Wood", "rarity": "uncommon", "description": "Quidditch Captain"},
    {"id": "seamus_finnigan", "name": "Seamus Finnigan", "rarity": "uncommon", "description": "Explosive Expert"},
    {"id": "dean_thomas", "name": "Dean Thomas", "rarity": "uncommon", "description": "Gryffindor Artist"},
    {"id": "lavender_brown", "name": "Lavender Brown", "rarity": "uncommon", "description": "Gryffindor Student"},
    {"id": "parvati_patil", "name": "Parvati Patil", "rarity": "uncommon", "description": "Gryffindor Twin"},
    {"id": "padma_patil", "name": "Padma Patil", "rarity": "uncommon", "description": "Ravenclaw Twin"},
    {"id": "colin_creevey", "name": "Colin Creevey", "rarity": "uncommon", "description": "Photography Fan"},
    {"id": "ernie_macmillan", "name": "Ernie Macmillan", "rarity": "uncommon", "description": "Hufflepuff Prefect"},
    {"id": "hannah_abbott", "name": "Hannah Abbott", "rarity": "uncommon", "description": "Hufflepuff Student"},
    {"id": "justin_finch", "name": "Justin Finch-Fletchley", "rarity": "uncommon", "description": "Hufflepuff Student"},
    {"id": "pansy_parkinson", "name": "Pansy Parkinson", "rarity": "uncommon", "description": "Slytherin Student"},
    {"id": "blaise_zabini", "name": "Blaise Zabini", "rarity": "uncommon", "description": "Slytherin Student"},
    {"id": "crabbe", "name": "Vincent Crabbe", "rarity": "uncommon", "description": "Slytherin Student"},
    {"id": "goyle", "name": "Gregory Goyle", "rarity": "uncommon", "description": "Slytherin Student"},
    {"id": "percy_weasley", "name": "Percy Weasley", "rarity": "uncommon", "description": "Head Boy"},
    {"id": "bill_weasley", "name": "Bill Weasley", "rarity": "uncommon", "description": "Curse Breaker"},
    {"id": "charlie_weasley", "name": "Charlie Weasley", "rarity": "uncommon", "description": "Dragon Keeper"},
    {"id": "fleur_delacour", "name": "Fleur Delacour", "rarity": "uncommon", "description": "Triwizard Champion"},
    {"id": "viktor_krum", "name": "Viktor Krum", "rarity": "uncommon", "description": "Quidditch Star"},
    {"id": "gilderoy_lockhart", "name": "Gilderoy Lockhart", "rarity": "uncommon", "description": "Order of Merlin"},
    # Common (50)
    {"id": "madam_hooch", "name": "Madam Hooch", "rarity": "common", "description": "Flying Instructor"},
    {"id": "madam_pomfrey", "name": "Madam Pomfrey", "rarity": "common", "description": "Hogwarts Matron"},
    {"id": "argus_filch", "name": "Argus Filch", "rarity": "common", "description": "Caretaker"},
    {"id": "mrs_norris", "name": "Mrs. Norris", "rarity": "common", "description": "Filch's Cat"},
    {"id": "peeves", "name": "Peeves", "rarity": "common", "description": "Poltergeist"},
    {"id": "nearly_headless_nick", "name": "Nearly Headless Nick", "rarity": "common", "description": "Gryffindor Ghost"},
    {"id": "bloody_baron", "name": "Bloody Baron", "rarity": "common", "description": "Slytherin Ghost"},
    {"id": "grey_lady", "name": "Grey Lady", "rarity": "common", "description": "Ravenclaw Ghost"},
    {"id": "fat_friar", "name": "Fat Friar", "rarity": "common", "description": "Hufflepuff Ghost"},
    {"id": "moaning_myrtle", "name": "Moaning Myrtle", "rarity": "common", "description": "Bathroom Ghost"},
    {"id": "professor_trelawney", "name": "Sybill Trelawney", "rarity": "common", "description": "Divination"},
    {"id": "professor_binns", "name": "Professor Binns", "rarity": "common", "description": "History of Magic"},
    {"id": "professor_vector", "name": "Professor Vector", "rarity": "common", "description": "Arithmancy"},
    {"id": "professor_sinistra", "name": "Professor Sinistra", "rarity": "common", "description": "Astronomy"},
    {"id": "firenze", "name": "Firenze", "rarity": "common", "description": "Centaur Divination"},
    {"id": "glanmore_peakes", "name": "Glanmore Peakes", "rarity": "common", "description": "Sea Serpent Slayer"},
    {"id": "chauncey_oldridge", "name": "Chauncey Oldridge", "rarity": "common", "description": "First Dragon Pox Victim"},
    {"id": "alberta_toothill", "name": "Alberta Toothill", "rarity": "common", "description": "Duelling Champion"},
    {"id": "cornelius_fudge", "name": "Cornelius Fudge", "rarity": "common", "description": "Former Minister"},
    {"id": "rufus_scrimgeour", "name": "Rufus Scrimgeour", "rarity": "common", "description": "Former Minister"},
]

# ==================== HELPER FUNCTIONS ====================

def generate_wand(house_scores: dict) -> dict:
    """Generate a wand based on house scores"""
    # Determine dominant traits
    scores = house_scores
    total = sum(scores.values()) or 1
    
    # Calculate trait scores
    bravery = scores.get("gryffindor", 0) / total
    wisdom = scores.get("ravenclaw", 0) / total
    loyalty = scores.get("hufflepuff", 0) / total
    ambition = scores.get("slytherin", 0) / total
    
    # Select wood based on traits
    if bravery > 0.35:
        wood = random.choice(["Holly", "Oak", "Cypress", "Ebony"])
    elif wisdom > 0.35:
        wood = random.choice(["Vine", "Cherry", "Rowan", "Pine"])
    elif loyalty > 0.35:
        wood = random.choice(["Willow", "Ash", "Dogwood", "Oak"])
    else:
        wood = random.choice(["Yew", "Elder", "Hawthorn", "Ebony"])
    
    # Select core
    if ambition > 0.3:
        core = "Dragon Heartstring"
    elif bravery > 0.3:
        core = "Phoenix Feather"
    else:
        core = "Unicorn Hair"
    
    # Calculate length (9-15 inches based on boldness)
    boldness = bravery + ambition
    length = 9 + int(boldness * 6)
    length = min(15, max(9, length))
    
    # Flexibility based on adaptability
    adaptability = (wisdom + loyalty) / 2
    flex_idx = int(adaptability * 5)
    flexibility = WAND_FLEXIBILITIES[min(flex_idx, 5)]
    
    wood_data = WAND_WOODS.get(wood, {"description": "A fine wand wood."})
    core_data = WAND_CORES.get(core, {"description": "A powerful core."})
    
    description = f"{wood_data['description']} {core_data['description']}"
    
    return {
        "wood": wood,
        "core": core,
        "length": f"{length} inches",
        "flexibility": flexibility,
        "description": description
    }

def open_card_pack(pack_type: str) -> list:
    """Open a card pack and return card IDs"""
    packs = {
        "common": {"cards": 3, "rates": {"common": 85, "uncommon": 15}},
        "rare": {"cards": 5, "rates": {"common": 50, "uncommon": 35, "rare": 15}},
        "legendary": {"cards": 7, "rates": {"uncommon": 40, "rare": 40, "epic": 15, "legendary": 5}}
    }
    
    pack = packs.get(pack_type, packs["common"])
    result = []
    
    for _ in range(pack["cards"]):
        roll = random.randint(1, 100)
        cumulative = 0
        selected_rarity = "common"
        
        for rarity, rate in pack["rates"].items():
            cumulative += rate
            if roll <= cumulative:
                selected_rarity = rarity
                break
        
        # Get cards of that rarity
        cards_of_rarity = [c for c in WIZARD_CARDS if c["rarity"] == selected_rarity]
        if cards_of_rarity:
            selected_card = random.choice(cards_of_rarity)
            result.append(selected_card)
    
    return result

# ==================== API ROUTES ====================

@api_router.get("/")
async def root():
    return {"message": "Hogwarts Simulator API"}

@api_router.post("/users/create")
async def create_user(user: UserCreate):
    now = datetime.now(timezone.utc).isoformat()
    user_id = str(uuid.uuid4())
    
    user_doc = {
        "id": user_id,
        "firstName": user.firstName,
        "lastName": user.lastName or "",
        "age": user.age,
        "bloodStatus": user.bloodStatus or "Unknown",
        "house": None,
        "houseScores": None,
        "wand": None,
        "year": 1,
        "housePoints": 0,
        "galleons": 50,
        "classesCompleted": 0,
        "created": now,
        "lastLogin": now,
        "lastClassDate": None
    }
    
    await db.users.insert_one(user_doc)
    
    # Remove _id before returning
    user_doc.pop("_id", None)
    return user_doc

@api_router.get("/users/{user_id}")
async def get_user(user_id: str):
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@api_router.get("/sorting/questions")
async def get_sorting_questions():
    return {"questions": SORTING_QUESTIONS}

@api_router.post("/users/complete-sorting")
async def complete_sorting(data: SortingComplete):
    user = await db.users.find_one({"id": data.userId})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    scores_dict = data.scores.model_dump()
    
    await db.users.update_one(
        {"id": data.userId},
        {"$set": {
            "house": data.house,
            "houseScores": scores_dict
        }}
    )
    
    return {"success": True, "house": data.house, "scores": scores_dict}

@api_router.post("/users/complete-wand")
async def complete_wand(data: WandComplete):
    user = await db.users.find_one({"id": data.userId})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    wand_dict = data.wand.model_dump()
    
    await db.users.update_one(
        {"id": data.userId},
        {"$set": {"wand": wand_dict}}
    )
    
    return {"success": True, "wand": wand_dict}

@api_router.get("/wand/generate/{user_id}")
async def generate_wand_for_user(user_id: str):
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    house_scores = user.get("houseScores", {"gryffindor": 25, "ravenclaw": 25, "hufflepuff": 25, "slytherin": 25})
    wand = generate_wand(house_scores)
    
    # Generate some "wrong" wands for the trying experience
    wrong_wands = []
    for _ in range(3):
        wrong_wand = {
            "wood": random.choice(list(WAND_WOODS.keys())),
            "core": random.choice(list(WAND_CORES.keys())),
            "length": f"{random.randint(9, 15)} inches"
        }
        wrong_wands.append(wrong_wand)
    
    return {"correctWand": wand, "wrongWands": wrong_wands}

@api_router.get("/classes/questions/{class_name}")
async def get_class_questions(class_name: str):
    questions = CLASS_QUESTIONS.get(class_name)
    if not questions:
        raise HTTPException(status_code=404, detail="Class not found")
    return {"questions": questions, "className": class_name}

@api_router.post("/classes/complete")
async def complete_class(data: ClassComplete):
    user = await db.users.find_one({"id": data.userId})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check cooldown (24 hours)
    last_class = user.get("lastClassDate")
    if last_class:
        last_class_dt = datetime.fromisoformat(last_class) if isinstance(last_class, str) else last_class
        if datetime.now(timezone.utc) - last_class_dt < timedelta(hours=24):
            # Check if same class
            pass  # Allow for now, but could add per-class cooldown
    
    # Calculate rewards
    score = data.score
    if score == 10:
        galleons = 30
        house_points = 10
    elif score >= 7:
        galleons = 20
        house_points = 5
    elif score >= 5:
        galleons = 10
        house_points = 2
    else:
        galleons = 0
        house_points = 0
    
    now = datetime.now(timezone.utc).isoformat()
    
    new_galleons = user.get("galleons", 0) + galleons
    new_house_points = user.get("housePoints", 0) + house_points
    new_classes = user.get("classesCompleted", 0) + 1
    
    await db.users.update_one(
        {"id": data.userId},
        {"$set": {
            "galleons": new_galleons,
            "housePoints": new_house_points,
            "classesCompleted": new_classes,
            "lastClassDate": now
        }}
    )
    
    # Record class history
    await db.class_history.insert_one({
        "userId": data.userId,
        "className": data.className,
        "score": score,
        "maxScore": data.maxScore,
        "galleons": galleons,
        "housePoints": house_points,
        "date": now
    })
    
    return {
        "success": True,
        "galleons": galleons,
        "housePoints": house_points,
        "newTotals": {"galleons": new_galleons, "housePoints": new_house_points}
    }

@api_router.post("/cards/buy")
async def buy_card_pack(data: CardPurchase):
    user = await db.users.find_one({"id": data.userId})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check price
    prices = {"common": 20, "rare": 50, "legendary": 100}
    price = prices.get(data.packType, 20)
    
    if user.get("galleons", 0) < price:
        raise HTTPException(status_code=400, detail="Not enough Galleons")
    
    # Open pack
    cards = open_card_pack(data.packType)
    
    # Update user galleons
    new_galleons = user.get("galleons", 0) - price
    await db.users.update_one(
        {"id": data.userId},
        {"$set": {"galleons": new_galleons}}
    )
    
    # Add cards to collection
    now = datetime.now(timezone.utc).isoformat()
    for card in cards:
        await db.card_collections.update_one(
            {"userId": data.userId, "cardId": card["id"]},
            {"$setOnInsert": {"obtained": now}, "$inc": {"count": 1}},
            upsert=True
        )
    
    return {
        "success": True,
        "cards": cards,
        "newGalleons": new_galleons
    }

@api_router.get("/cards/collection/{user_id}")
async def get_card_collection(user_id: str):
    cards = await db.card_collections.find({"userId": user_id}, {"_id": 0}).to_list(1000)
    
    # Enrich with card data
    card_ids = [c["cardId"] for c in cards]
    enriched = []
    for card in WIZARD_CARDS:
        if card["id"] in card_ids:
            card_data = next((c for c in cards if c["cardId"] == card["id"]), {})
            enriched.append({**card, "obtained": card_data.get("obtained"), "count": card_data.get("count", 1)})
    
    return {
        "cards": enriched,
        "totalCollected": len(enriched),
        "totalCards": len(WIZARD_CARDS)
    }

@api_router.get("/cards/all")
async def get_all_cards():
    return {"cards": WIZARD_CARDS}

@api_router.get("/leaderboard/houses")
async def get_house_leaderboard():
    # Aggregate house points from all users
    pipeline = [
        {"$match": {"house": {"$ne": None}}},
        {"$group": {"_id": "$house", "totalPoints": {"$sum": "$housePoints"}}}
    ]
    results = await db.users.aggregate(pipeline).to_list(100)
    
    houses = {
        "Gryffindor": 0,
        "Ravenclaw": 0,
        "Hufflepuff": 0,
        "Slytherin": 0
    }
    
    for r in results:
        if r["_id"] in houses:
            houses[r["_id"]] = r["totalPoints"]
    
    # Sort by points
    sorted_houses = sorted(houses.items(), key=lambda x: x[1], reverse=True)
    
    return {"houses": [{"house": h, "points": p} for h, p in sorted_houses]}

@api_router.get("/leaderboard/students")
async def get_student_leaderboard(limit: int = 100):
    users = await db.users.find(
        {"house": {"$ne": None}},
        {"_id": 0, "id": 1, "firstName": 1, "house": 1, "year": 1, "housePoints": 1}
    ).sort("housePoints", -1).limit(limit).to_list(limit)
    
    return {"students": users}

# Include router and middleware
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
