import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MagicalParticles } from '../components/MagicalParticles';
import { MagicalButton } from '../components/MagicalButton';
import { createUser } from '../services/api';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Loader2 } from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    age: '',
    bloodStatus: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    
    if (!formData.firstName || formData.firstName.length < 2) {
      newErrors.firstName = 'First name must be at least 2 characters';
    }
    if (formData.firstName.length > 30) {
      newErrors.firstName = 'First name must be less than 30 characters';
    }
    if (!/^[a-zA-Z\s'-]+$/.test(formData.firstName)) {
      newErrors.firstName = 'Only letters, hyphens, and apostrophes allowed';
    }
    
    if (!formData.age) {
      newErrors.age = 'Please select your age';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    setLoading(true);
    try {
      const userData = await createUser({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        age: parseInt(formData.age),
        bloodStatus: formData.bloodStatus || 'Unknown',
      });
      
      localStorage.setItem('hogwartsUserId', userData.id);
      localStorage.setItem('hogwartsUserName', userData.firstName);
      
      navigate('/sorting');
    } catch (error) {
      console.error('Registration failed:', error);
      setErrors({ submit: 'Failed to register. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen relative overflow-hidden flex items-center justify-center py-12"
      style={{
        backgroundImage: `linear-gradient(rgba(15, 10, 30, 0.85), rgba(26, 15, 46, 0.9)), url('https://images.unsplash.com/photo-1618944913480-b67ee16d7b77?crop=entropy&cs=srgb&fm=jpg&q=85')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      data-testid="register-page"
    >
      <MagicalParticles count={25} />

      <div className="relative z-10 w-full max-w-md mx-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-cinzel text-3xl md:text-4xl text-gold text-glow-gold mb-2">
            Student Registration
          </h1>
          <p className="font-crimson text-gray-300">
            Record your details in the Book of Admittance
          </p>
        </div>

        {/* Form */}
        <div className="parchment p-8 animate-fade-in">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* First Name */}
            <div className="space-y-2">
              <Label htmlFor="firstName" className="font-crimson text-purple-deep font-semibold">
                First Name <span className="text-red-600">*</span>
              </Label>
              <Input
                id="firstName"
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                placeholder="Enter your first name"
                className="bg-amber-50/50 border-purple-royal/30 text-purple-deep placeholder:text-purple-mystic/50 font-crimson"
                data-testid="first-name-input"
              />
              {errors.firstName && (
                <p className="text-red-600 text-sm font-crimson">{errors.firstName}</p>
              )}
            </div>

            {/* Last Name */}
            <div className="space-y-2">
              <Label htmlFor="lastName" className="font-crimson text-purple-deep font-semibold">
                Last Name <span className="text-purple-mystic/60">(optional)</span>
              </Label>
              <Input
                id="lastName"
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                placeholder="Enter your last name"
                className="bg-amber-50/50 border-purple-royal/30 text-purple-deep placeholder:text-purple-mystic/50 font-crimson"
                data-testid="last-name-input"
              />
            </div>

            {/* Age */}
            <div className="space-y-2">
              <Label htmlFor="age" className="font-crimson text-purple-deep font-semibold">
                Age <span className="text-red-600">*</span>
              </Label>
              <Select
                value={formData.age}
                onValueChange={(value) => setFormData({ ...formData, age: value })}
              >
                <SelectTrigger 
                  className="bg-amber-50/50 border-purple-royal/30 text-purple-deep font-crimson"
                  data-testid="age-select"
                >
                  <SelectValue placeholder="Select your age" />
                </SelectTrigger>
                <SelectContent className="bg-amber-100 border-purple-royal/30">
                  {[11, 12, 13, 14, 15, 16, 17].map((age) => (
                    <SelectItem 
                      key={age} 
                      value={age.toString()}
                      className="font-crimson text-purple-deep hover:bg-purple-mystic/20"
                    >
                      {age} years old
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.age && (
                <p className="text-red-600 text-sm font-crimson">{errors.age}</p>
              )}
            </div>

            {/* Blood Status */}
            <div className="space-y-2">
              <Label htmlFor="bloodStatus" className="font-crimson text-purple-deep font-semibold">
                Blood Status <span className="text-purple-mystic/60">(for records)</span>
              </Label>
              <Select
                value={formData.bloodStatus}
                onValueChange={(value) => setFormData({ ...formData, bloodStatus: value })}
              >
                <SelectTrigger 
                  className="bg-amber-50/50 border-purple-royal/30 text-purple-deep font-crimson"
                  data-testid="blood-status-select"
                >
                  <SelectValue placeholder="Select blood status" />
                </SelectTrigger>
                <SelectContent className="bg-amber-100 border-purple-royal/30">
                  <SelectItem value="Muggle-born" className="font-crimson text-purple-deep">Muggle-born</SelectItem>
                  <SelectItem value="Half-blood" className="font-crimson text-purple-deep">Half-blood</SelectItem>
                  <SelectItem value="Pure-blood" className="font-crimson text-purple-deep">Pure-blood</SelectItem>
                  <SelectItem value="Unknown" className="font-crimson text-purple-deep">I don't know</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {errors.submit && (
              <p className="text-red-600 text-sm font-crimson text-center">{errors.submit}</p>
            )}

            {/* Submit Button */}
            <div className="pt-4">
              <MagicalButton
                type="submit"
                variant="gold"
                disabled={loading}
                className="w-full"
                data-testid="continue-sorting-btn"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Recording...
                  </span>
                ) : (
                  'Continue to Sorting Ceremony'
                )}
              </MagicalButton>
            </div>
          </form>
        </div>

        {/* Decorative text */}
        <p className="text-center mt-6 font-crimson text-gray-400 text-sm italic">
          "Every great wizard started with a single step..."
        </p>
      </div>
    </div>
  );
};

export default Register;
