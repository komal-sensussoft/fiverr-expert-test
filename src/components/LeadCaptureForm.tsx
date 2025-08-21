import { useState, useEffect } from 'react';
import { Mail, User, CheckCircle, Building2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { validateLeadForm, ValidationError } from '@/lib/validation';
import { useLeadStore } from '@/lib/lead-store';
import { supabase } from '@/integrations/supabase/client';

export const LeadCaptureForm = () => {
  const [formData, setFormData] = useState({ name: '', email: '', industry: '' });
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { setSubmitted, addLead } = useLeadStore();


  const getFieldError = (field: string) => {
    return validationErrors.find(error => error.field === field)?.message;
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateLeadForm(formData);
    setValidationErrors(errors);

    if (errors.length === 0) {
      setIsLoading(true);
      
      try {
        // Step 1: Check for duplicate email first
        const { data: existingLeads, error: checkError } = await supabase
          .from('leads')
          .select('id, email, submitted_at')
          .eq('email', formData.email);

        if (checkError) {
          console.error('Error checking for existing email:', checkError);
          toast({
            title: "Check Error",
            description: "Error checking email. Please try again.",
            variant: "destructive",
          });
          return;
        }

        const existingLead = existingLeads && existingLeads.length > 0 ? existingLeads[0] : null;

        // If email already exists, show duplicate message
        if (existingLead) {
          console.log(`Email ${formData.email} already exists in database`);
          toast({
            title: "Already Registered! 📧",
            description: "This email is already registered! Check your inbox for our previous email.",
            variant: "default",
          });
          setFormData({ name: '', email: '', industry: '' }); // Reset form
          return;
        }

        // Step 2: Save lead to database
        const { data: leadData, error: dbError } = await supabase
          .from('leads')
          .insert({
            name: formData.name,
            email: formData.email,
            industry: formData.industry,
            submitted_at: new Date().toISOString()
          })
          .select()
          .single();

        if (dbError) {
          console.error('Error saving lead to database:', dbError);
          
          // Check if it's a unique constraint violation (fallback)
          if (dbError.code === '23505' || dbError.message.includes('unique_email')) {
            toast({
              title: "Already Registered! 📧",
              description: "This email is already registered! Check your inbox for our previous email.",
              variant: "default",
            });
            setFormData({ name: '', email: '', industry: '' });
            return;
          }
          
          toast({
            title: "Database Error",
            description: "Error saving your information. Please try again.",
            variant: "destructive",
          });
          return;
        }

        console.log('Lead saved to database successfully:', leadData);

        // Step 3: Add lead to global store
        addLead({
          name: formData.name,
          email: formData.email,
          industry: formData.industry,
          submitted_at: new Date().toISOString(),
        });

        // Step 4: Try to send confirmation email (non-blocking)
        let emailSent = false;
        try {
          const { data: emailData, error: emailError } = await supabase.functions.invoke('send-confirm-email', {
            body: {
              name: formData.name,
              email: formData.email,
              industry: formData.industry,
            },
          });

          if (emailError) {
            console.error('Error sending confirmation email:', emailError);
          } else {
            console.log('Confirmation email sent successfully');
            emailSent = true;
          }
        } catch (emailError) {
          console.error('Error calling email function:', emailError);
        }

        // Step 5: Show success message (always show success since lead was saved)
        if (emailSent) {
          toast({
            title: "Success! 🎉",
            description: "Welcome aboard! Check your email for confirmation.",
            variant: "default",
          });
        } else {
          toast({
            title: "Almost there! ✅",
            description: "Your information is saved! We'll send you updates soon.",
            variant: "default",
          });
        }

        // Always proceed to success screen since lead was saved
        setSubmitted(true);
        setFormData({ name: '', email: '', industry: '' });
      } catch (emailError) {
        console.error('Error calling email function:', emailError);
        toast({ // ADDED: toast notification instead of alert()
          title: "Submission Error",
          description: "Sorry, there was an error submitting your information. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false); // ADDED: always reset loading state
      }
      
      // REMOVED: Duplicate API call that was here in old version
      // REMOVED: Local leads array update: setLeads([...leads, lead]);
      // REMOVED: Local submitted state: setSubmitted(true);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (validationErrors.some(error => error.field === field)) {
      setValidationErrors(prev => prev.filter(error => error.field !== field));
    }
  };

  // REMOVED: if (submitted) return <SuccessComponent /> - was duplicate with SuccessMessage.tsx
  // Success state is now handled by LeadCapturePage showing SuccessMessage component

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-gradient-card p-8 rounded-2xl shadow-card border border-border backdrop-blur-sm animate-slide-up">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-glow">
            <Mail className="w-8 h-8 text-primary-foreground" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Join Our Community</h2>
          <p className="text-muted-foreground">Be the first to know when we launch</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Your name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className={`pl-10 h-12 bg-input border-border text-foreground placeholder:text-muted-foreground transition-smooth
                  ${getFieldError('name') ? 'border-destructive' : 'focus:border-accent focus:shadow-glow'}
                `}
              />
            </div>
            {getFieldError('name') && (
              <p className="text-destructive text-sm animate-fade-in">{getFieldError('name')}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="email"
                placeholder="your@email.com"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className={`pl-10 h-12 bg-input border-border text-foreground placeholder:text-muted-foreground transition-smooth
                  ${getFieldError('email') ? 'border-destructive' : 'focus:border-accent focus:shadow-glow'}
                `}
              />
            </div>
            {getFieldError('email') && (
              <p className="text-destructive text-sm animate-fade-in">{getFieldError('email')}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground z-10" />
              <Select value={formData.industry} onValueChange={(value) => handleInputChange('industry', value)}>
                <SelectTrigger className={`pl-10 h-12 bg-input border-border text-foreground transition-smooth
                  ${getFieldError('industry') ? 'border-destructive' : 'focus:border-accent focus:shadow-glow'}
                `}>
                  <SelectValue placeholder="Select your industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="technology">Technology</SelectItem>
                  <SelectItem value="healthcare">Healthcare</SelectItem>
                  <SelectItem value="finance">Finance</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="retail">Retail & E-commerce</SelectItem>
                  <SelectItem value="manufacturing">Manufacturing</SelectItem>
                  <SelectItem value="consulting">Consulting</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {getFieldError('industry') && (
              <p className="text-destructive text-sm animate-fade-in">{getFieldError('industry')}</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isLoading} // ADDED: disable button during loading
            className="w-full h-12 bg-gradient-primary text-primary-foreground font-semibold rounded-lg shadow-glow hover:shadow-[0_0_60px_hsl(210_100%_60%/0.3)] transition-smooth transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100" // ADDED: disabled styles
          >
            {isLoading ? ( // ADDED: conditional loading state
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" /> {/* ADDED: loading spinner */}
                Submitting...
              </>
            ) : (
              <>
                <CheckCircle className="w-5 h-5 mr-2" />
                Get Early Access
              </>
            )}
          </Button>
        </form>

        <p className="text-xs text-muted-foreground text-center mt-6">
          By submitting, you agree to receive updates. Unsubscribe anytime.
        </p>
      </div>
    </div>
  );
};
