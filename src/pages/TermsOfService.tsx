import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, FileText, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { SUPPORT_EMAIL } from '@/config/support';

const TermsOfService: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();

  const lastUpdated = 'January 20, 2025';

  return (
    <div className="min-h-screen pb-8 px-4 pt-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(-1)}
          className="flex-shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-foreground">
            {language === 'bm' ? 'Terma Perkhidmatan' : 'Terms of Service'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === 'bm' ? 'Kemas kini terakhir' : 'Last updated'}: {lastUpdated}
          </p>
        </div>
        <FileText className="w-6 h-6 text-primary" />
      </div>

      <div className="space-y-6">
        {/* Agreement */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Agreement to Terms</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              By accessing or using AutiAlly ("the Service"), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the Service.
            </p>
          </CardContent>
        </Card>

        {/* Critical Disclaimer */}
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3 text-destructive">Medical Disclaimer</h2>
            <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
              <p>
                <strong>AutiAlly is NOT a medical application and does NOT provide medical advice, diagnosis, or treatment.</strong>
              </p>
              <p>
                Our AI companion, Mimi, provides supportive guidance, educational resources, and emotional support for parents and caregivers of children with autism and developmental needs. Mimi is not a licensed therapist, psychologist, or medical professional.
              </p>
              <p>
                <strong>Always consult qualified healthcare professionals, therapists, or specialists for medical concerns, diagnoses, or treatment plans.</strong> AutiAlly should complement, not replace, professional care.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Description of Service */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Description of Service</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              AutiAlly provides:
            </p>
            <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground leading-relaxed">
              <li>An AI-powered support companion (Mimi) for parenting guidance</li>
              <li>Educational resources and modules about autism and child development</li>
              <li>Mood and behavior logging tools</li>
              <li>Calming games and sensory activities for children</li>
              <li>Weekly AI-generated insights and reports (Expert plans)</li>
            </ul>
          </CardContent>
        </Card>

        {/* User Accounts */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">User Accounts</h2>
            <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground leading-relaxed">
              <li>You must provide accurate and complete information when creating an account</li>
              <li>You are responsible for maintaining the security of your account credentials</li>
              <li>You must be at least 18 years old to use the Service</li>
              <li>One account per person; accounts are non-transferable</li>
            </ul>
          </CardContent>
        </Card>

        {/* Subscriptions and Payments */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Subscriptions and Payments</h2>
            <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
              <div>
                <h3 className="font-medium text-foreground mb-1">Plans</h3>
                <p>We offer Free, Mimi Expert, and Mimi Expert Plus subscription plans. Plan features and pricing are displayed on our subscription page.</p>
              </div>
              <div>
                <h3 className="font-medium text-foreground mb-1">Payment Providers</h3>
                <p>Payments are processed securely through:</p>
                <ul className="list-disc list-inside ml-4 mt-1">
                  <li><strong>Stripe</strong> – For international payments</li>
                  <li><strong>ToyyibPay</strong> – For Malaysian users (FPX)</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-foreground mb-1">Billing</h3>
                <p>Subscriptions are billed monthly. You authorize us to charge your selected payment method on a recurring basis until cancelled.</p>
              </div>
              <div>
                <h3 className="font-medium text-foreground mb-1">Refunds</h3>
                <p>Refunds are handled on a case-by-case basis. Contact support for refund requests within 7 days of purchase.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Content */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">User Content and Uploads</h2>
            <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
              <p>
                You retain ownership of any content you submit, including text, images, and videos uploaded for AI analysis.
              </p>
              <p>
                <strong>Image and Video Usage:</strong> Media uploaded for Mimi Expert Plus situational analysis is processed by our AI systems to provide guidance. These files are:
              </p>
              <ul className="list-disc list-inside ml-4">
                <li>Used solely for providing the requested analysis</li>
                <li>Not stored permanently after processing</li>
                <li>Not used for AI training or shared with third parties</li>
                <li>Subject to content moderation for safety</li>
              </ul>
              <p>
                You are responsible for ensuring you have the right to share any content uploaded and that it does not violate any laws.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Acceptable Use */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Acceptable Use</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              You agree NOT to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground leading-relaxed">
              <li>Use the Service for any unlawful purpose</li>
              <li>Attempt to gain unauthorized access to our systems</li>
              <li>Upload harmful, offensive, or inappropriate content</li>
              <li>Impersonate others or misrepresent your identity</li>
              <li>Use automated tools to scrape or access the Service</li>
              <li>Interfere with the proper functioning of the Service</li>
            </ul>
          </CardContent>
        </Card>

        {/* Intellectual Property */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Intellectual Property</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              AutiAlly, Mimi, and all associated logos, designs, text, graphics, and software are owned by AutiAlly and protected by intellectual property laws. You may not copy, modify, or distribute our content without permission.
            </p>
          </CardContent>
        </Card>

        {/* Limitation of Liability */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Limitation of Liability</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              To the maximum extent permitted by law, AutiAlly and its operators shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including but not limited to loss of data, emotional distress, or any damages arising from reliance on AI-generated content. The Service is provided "as is" without warranties of any kind.
            </p>
          </CardContent>
        </Card>

        {/* Termination */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Termination</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We may suspend or terminate your access to the Service at our discretion if you violate these Terms. You may cancel your account at any time through the app settings or by contacting support.
            </p>
          </CardContent>
        </Card>

        {/* Changes to Terms */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Changes to Terms</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We reserve the right to modify these Terms at any time. Continued use of the Service after changes constitutes acceptance of the updated Terms.
            </p>
          </CardContent>
        </Card>

        {/* Governing Law */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Governing Law</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              These Terms are governed by the laws of Malaysia. Any disputes shall be resolved in the courts of Malaysia.
            </p>
          </CardContent>
        </Card>

        {/* Privacy */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Privacy</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your use of the Service is also governed by our{' '}
              <Link to="/privacy" className="text-primary hover:underline">
                Privacy Policy
              </Link>
              , which is incorporated into these Terms by reference.
            </p>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card className="border-primary/30">
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Contact Us</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              If you have questions about these Terms, please contact us:
            </p>
            <a 
              href={`mailto:${SUPPORT_EMAIL}`}
              className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
            >
              <Mail className="w-4 h-4" />
              {SUPPORT_EMAIL}
            </a>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TermsOfService;
