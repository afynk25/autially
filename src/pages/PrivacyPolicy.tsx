import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { SUPPORT_EMAIL } from '@/config/support';

const PrivacyPolicy: React.FC = () => {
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
            {language === 'bm' ? 'Dasar Privasi' : 'Privacy Policy'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === 'bm' ? 'Kemas kini terakhir' : 'Last updated'}: {lastUpdated}
          </p>
        </div>
        <Shield className="w-6 h-6 text-primary" />
      </div>

      <div className="space-y-6">
        {/* Introduction */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Introduction</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              AutiAlly ("we", "our", or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application and web services.
            </p>
          </CardContent>
        </Card>

        {/* Important Disclaimer */}
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3 text-primary">Important Disclaimer</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong>AutiAlly is NOT a medical application.</strong> We do not provide medical advice, diagnosis, or treatment. Our AI companion, Mimi, offers supportive guidance and educational resources for parents and caregivers of children with autism and developmental needs. Always consult qualified healthcare professionals for medical concerns.
            </p>
          </CardContent>
        </Card>

        {/* Information We Collect */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Information We Collect</h2>
            <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
              <div>
                <h3 className="font-medium text-foreground mb-1">Account Information</h3>
                <p>Email address, display name, and authentication credentials when you create an account.</p>
              </div>
              <div>
                <h3 className="font-medium text-foreground mb-1">Child Profile Data</h3>
                <p>Optional information about your child (name, age, preferences) to personalize the experience. This data is stored securely and never shared with third parties.</p>
              </div>
              <div>
                <h3 className="font-medium text-foreground mb-1">Usage Data</h3>
                <p>App interactions, mood logs, and chat history with Mimi to improve our services and provide personalized support.</p>
              </div>
              <div>
                <h3 className="font-medium text-foreground mb-1">Images and Videos</h3>
                <p>If you use Mimi Expert Plus features, you may upload images or videos for situational analysis. These files are processed securely, used solely for providing AI-powered guidance, and are not stored permanently or used for training purposes.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* How We Use Your Information */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">How We Use Your Information</h2>
            <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground leading-relaxed">
              <li>Provide and maintain our services</li>
              <li>Personalize your experience with Mimi</li>
              <li>Generate weekly reports and insights (Expert plans)</li>
              <li>Process payments and manage subscriptions</li>
              <li>Send important service updates</li>
              <li>Improve our AI companion and features</li>
            </ul>
          </CardContent>
        </Card>

        {/* Payment Processing */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Payment Processing</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              We use trusted third-party payment processors to handle transactions:
            </p>
            <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground leading-relaxed">
              <li><strong>Stripe</strong> – For international payments. Stripe's privacy policy applies to payment data.</li>
              <li><strong>ToyyibPay</strong> – For Malaysian users (FPX payments). ToyyibPay's privacy policy applies to payment data.</li>
            </ul>
            <p className="text-sm text-muted-foreground leading-relaxed mt-3">
              We do not store your full payment card details. Only transaction IDs and subscription status are retained.
            </p>
          </CardContent>
        </Card>

        {/* Data Security */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Data Security</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We implement industry-standard security measures including encryption, secure authentication (Firebase), and secure cloud storage. However, no method of transmission over the Internet is 100% secure. We strive to protect your personal information but cannot guarantee absolute security.
            </p>
          </CardContent>
        </Card>

        {/* Data Retention */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Data Retention</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We retain your data for as long as your account is active or as needed to provide services. You may request deletion of your account and associated data at any time by contacting us.
            </p>
          </CardContent>
        </Card>

        {/* Children's Privacy */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Children's Privacy</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              AutiAlly is designed for use by parents and caregivers, not directly by children. We do not knowingly collect personal information from children under 13. Child profile information is provided and managed by parents/guardians.
            </p>
          </CardContent>
        </Card>

        {/* Your Rights */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Your Rights</h2>
            <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground leading-relaxed">
              <li>Access your personal data</li>
              <li>Request correction of inaccurate data</li>
              <li>Request deletion of your data</li>
              <li>Export your data in a portable format</li>
              <li>Opt out of non-essential communications</li>
            </ul>
          </CardContent>
        </Card>

        {/* Changes to This Policy */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Changes to This Policy</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the "Last updated" date.
            </p>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card className="border-primary/30">
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold mb-3">Contact Us</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              If you have questions about this Privacy Policy or your data, please contact us:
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

export default PrivacyPolicy;
