"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { KeyRound, Bell, Bot, CreditCard } from "lucide-react";

export default function SettingsPage() {

  const handleSave = () => {
    // In a real app, this would securely save to a backend or serverless function
    toast({
      title: "Settings Saved",
      description: "Your configuration has been updated.",
    });
  }

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tighter">System Settings</h1>
        <p className="text-muted-foreground">
          Configure system integrations and notification preferences.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          <Card className="bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-accent"/> API Keys & Integrations
              </CardTitle>
              <CardDescription>
                Enter your secret keys to connect to external services.
                These are stored securely.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="telegram-key" className="flex items-center gap-2"><Bot /> Telegram Bot API Key</Label>
                <Input id="telegram-key" type="password" placeholder="Enter your Telegram bot token" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stripe-key" className="flex items-center gap-2"><CreditCard /> Stripe Secret Key</Label>
                <Input id="stripe-key" type="password" placeholder="Enter your Stripe secret key" />
              </div>
               <div className="space-y-2">
                <Label htmlFor="coinbase-key">Coinbase Commerce API Key</Label>
                <Input id="coinbase-key" type="password" placeholder="Enter your Coinbase Commerce API key" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-accent" /> Notification Preferences
              </CardTitle>
              <CardDescription>
                Manage which email notifications are sent to users.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <Label htmlFor="welcome-email">Welcome Email</Label>
                    <p className="text-xs text-muted-foreground">Sent upon successful subscription.</p>
                  </div>
                  <Switch id="welcome-email" defaultChecked />
              </div>
               <div className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <Label htmlFor="expiry-warning">Expiry Warning</Label>
                    <p className="text-xs text-muted-foreground">Sent 2 days before subscription ends.</p>
                  </div>
                  <Switch id="expiry-warning" defaultChecked />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <Label htmlFor="expired-email">Expired Notification</Label>
                     <p className="text-xs text-muted-foreground">Sent when a subscription expires.</p>
                  </div>
                  <Switch id="expired-email" />
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-1">
             <Card className="bg-card/50 backdrop-blur-sm sticky top-24">
                <CardHeader>
                    <CardTitle>Save Changes</CardTitle>
                    <CardDescription>
                        Click the button below to apply your new settings.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                     <Button onClick={handleSave} className="w-full neon-glow-hover">Save Settings</Button>
                </CardContent>
             </Card>
        </div>
      </div>
    </div>
  );
}
