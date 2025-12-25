import requests
import sys
import json
from datetime import datetime

class HogwartsAPITester:
    def __init__(self, base_url="https://wizard-school-3.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                details += f" (Expected {expected_status})"
                try:
                    error_data = response.json()
                    details += f" - {error_data.get('detail', 'Unknown error')}"
                except:
                    details += f" - {response.text[:100]}"

            self.log_test(name, success, details)
            return success, response.json() if success and response.content else {}

        except Exception as e:
            self.log_test(name, False, f"Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )
        return success

    def test_create_user(self):
        """Test user creation"""
        test_user_data = {
            "firstName": "Harry",
            "lastName": "Potter",
            "age": 17,
            "bloodStatus": "Half-blood"
        }
        
        success, response = self.run_test(
            "Create User",
            "POST",
            "users/create",
            200,
            data=test_user_data
        )
        
        if success and 'id' in response:
            self.user_id = response['id']
            print(f"   Created user with ID: {self.user_id}")
            return True
        return False

    def test_get_user(self):
        """Test getting user by ID"""
        if not self.user_id:
            self.log_test("Get User", False, "No user ID available")
            return False
            
        success, response = self.run_test(
            "Get User",
            "GET",
            f"users/{self.user_id}",
            200
        )
        return success

    def test_sorting_questions(self):
        """Test getting sorting questions"""
        success, response = self.run_test(
            "Get Sorting Questions",
            "GET",
            "sorting/questions",
            200
        )
        
        if success and 'questions' in response:
            questions = response['questions']
            if len(questions) >= 20:
                print(f"   Found {len(questions)} sorting questions")
                return True
            else:
                self.log_test("Sorting Questions Count", False, f"Expected 20+ questions, got {len(questions)}")
        return success

    def test_complete_sorting(self):
        """Test completing sorting ceremony"""
        if not self.user_id:
            self.log_test("Complete Sorting", False, "No user ID available")
            return False
            
        sorting_data = {
            "userId": self.user_id,
            "house": "Gryffindor",
            "scores": {
                "gryffindor": 45,
                "ravenclaw": 20,
                "hufflepuff": 25,
                "slytherin": 10
            }
        }
        
        success, response = self.run_test(
            "Complete Sorting",
            "POST",
            "users/complete-sorting",
            200,
            data=sorting_data
        )
        return success

    def test_generate_wand(self):
        """Test wand generation"""
        if not self.user_id:
            self.log_test("Generate Wand", False, "No user ID available")
            return False
            
        success, response = self.run_test(
            "Generate Wand",
            "GET",
            f"wand/generate/{self.user_id}",
            200
        )
        
        if success and 'correctWand' in response and 'wrongWands' in response:
            print(f"   Generated wand with {len(response['wrongWands'])} trial wands")
            return True
        return success

    def test_complete_wand(self):
        """Test completing wand selection"""
        if not self.user_id:
            self.log_test("Complete Wand", False, "No user ID available")
            return False
            
        wand_data = {
            "userId": self.user_id,
            "wand": {
                "wood": "Holly",
                "core": "Phoenix Feather",
                "length": "11 inches",
                "flexibility": "Supple",
                "description": "A powerful wand for protection"
            }
        }
        
        success, response = self.run_test(
            "Complete Wand",
            "POST",
            "users/complete-wand",
            200,
            data=wand_data
        )
        return success

    def test_class_questions(self):
        """Test getting class questions for all classes"""
        classes = ["Potions", "Transfiguration", "Defense Against the Dark Arts", "Herbology"]
        all_success = True
        
        for class_name in classes:
            success, response = self.run_test(
                f"Get {class_name} Questions",
                "GET",
                f"classes/questions/{class_name}",
                200
            )
            
            if success and 'questions' in response:
                questions = response['questions']
                print(f"   {class_name}: {len(questions)} questions")
            else:
                all_success = False
                
        return all_success

    def test_complete_class(self):
        """Test completing a class"""
        if not self.user_id:
            self.log_test("Complete Class", False, "No user ID available")
            return False
            
        class_data = {
            "userId": self.user_id,
            "className": "Potions",
            "score": 8,
            "maxScore": 10
        }
        
        success, response = self.run_test(
            "Complete Class",
            "POST",
            "classes/complete",
            200,
            data=class_data
        )
        
        if success and 'galleons' in response and 'housePoints' in response:
            print(f"   Earned {response['galleons']} galleons and {response['housePoints']} house points")
            return True
        return success

    def test_buy_card_pack(self):
        """Test buying card packs"""
        if not self.user_id:
            self.log_test("Buy Card Pack", False, "No user ID available")
            return False
            
        pack_data = {
            "userId": self.user_id,
            "packType": "common"
        }
        
        success, response = self.run_test(
            "Buy Card Pack",
            "POST",
            "cards/buy",
            200,
            data=pack_data
        )
        
        if success and 'cards' in response:
            cards = response['cards']
            print(f"   Received {len(cards)} cards")
            return True
        return success

    def test_card_collection(self):
        """Test getting card collection"""
        if not self.user_id:
            self.log_test("Get Card Collection", False, "No user ID available")
            return False
            
        success, response = self.run_test(
            "Get Card Collection",
            "GET",
            f"cards/collection/{self.user_id}",
            200
        )
        
        if success and 'cards' in response:
            collection = response['cards']
            total = response.get('totalCards', 0)
            print(f"   Collection: {len(collection)}/{total} cards")
            return True
        return success

    def test_all_cards(self):
        """Test getting all available cards"""
        success, response = self.run_test(
            "Get All Cards",
            "GET",
            "cards/all",
            200
        )
        
        if success and 'cards' in response:
            cards = response['cards']
            print(f"   Total available cards: {len(cards)}")
            return True
        return success

    def test_house_leaderboard(self):
        """Test house leaderboard"""
        success, response = self.run_test(
            "Get House Leaderboard",
            "GET",
            "leaderboard/houses",
            200
        )
        
        if success and 'houses' in response:
            houses = response['houses']
            print(f"   House standings: {len(houses)} houses")
            return True
        return success

    def test_student_leaderboard(self):
        """Test student leaderboard"""
        success, response = self.run_test(
            "Get Student Leaderboard",
            "GET",
            "leaderboard/students",
            200
        )
        
        if success and 'students' in response:
            students = response['students']
            print(f"   Student leaderboard: {len(students)} students")
            return True
        return success

    def run_all_tests(self):
        """Run all API tests"""
        print("🧙‍♂️ Starting Hogwarts Simulator API Tests...")
        print(f"Testing against: {self.api_url}")
        print("=" * 50)

        # Test basic connectivity
        if not self.test_root_endpoint():
            print("❌ Root endpoint failed - stopping tests")
            return False

        # Test user management
        if not self.test_create_user():
            print("❌ User creation failed - stopping tests")
            return False

        self.test_get_user()

        # Test sorting ceremony
        self.test_sorting_questions()
        self.test_complete_sorting()

        # Test wand selection
        self.test_generate_wand()
        self.test_complete_wand()

        # Test classes
        self.test_class_questions()
        self.test_complete_class()

        # Test card system
        self.test_buy_card_pack()
        self.test_card_collection()
        self.test_all_cards()

        # Test leaderboards
        self.test_house_leaderboard()
        self.test_student_leaderboard()

        # Print summary
        print("=" * 50)
        print(f"📊 Tests completed: {self.tests_passed}/{self.tests_run}")
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success rate: {success_rate:.1f}%")

        return self.tests_passed == self.tests_run

def main():
    tester = HogwartsAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump({
            "timestamp": datetime.now().isoformat(),
            "total_tests": tester.tests_run,
            "passed_tests": tester.tests_passed,
            "success_rate": (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0,
            "results": tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())