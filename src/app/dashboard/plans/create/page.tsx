"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { generateSubscriptionPlanDescription } from "@/ai/flows/generate-subscription-plan-description";
import { useState } from "react";
import { Wand2, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

const formSchema = z.object({
  planName: z.string().min(2, "Plan name must be at least 2 characters."),
  features: z.string().min(10, "List at least one feature."),
  targetAudience: z
    .string()
    .min(5, "Target audience must be at least 5 characters."),
  planLengthMonths: z.coerce.number().min(1, "Plan length must be at least 1 month."),
  price: z.coerce.number().min(0, "Price must be a positive number."),
  description: z.string().optional(),
});

export default function CreatePlanPage() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      planName: "",
      features: "",
      targetAudience: "",
      planLengthMonths: 1,
      price: 15,
      description: "",
    },
  });

  async function handleGenerateDescription() {
    setIsGenerating(true);
    const { planName, features, targetAudience, planLengthMonths } = form.getValues();
    if (!planName || !features || !targetAudience || !planLengthMonths) {
      toast({
        title: "Missing Information",
        description: "Please fill out Plan Name, Features, Target Audience, and Plan Length before generating a description.",
        variant: "destructive"
      });
      setIsGenerating(false);
      return;
    }
    try {
      const result = await generateSubscriptionPlanDescription({
        planName,
        features: features.split(",").map((f) => f.trim()),
        targetAudience,
        planLengthMonths,
      });
      form.setValue("description", result.description);
    } catch (error) {
      console.error("Error generating description:", error);
      toast({
        title: "Generation Failed",
        description: "Could not generate a description. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!db) {
      toast({
        title: 'Firebase Not Configured',
        description: 'Please configure your Firebase credentials in .env to create a plan.',
        variant: 'destructive',
      });
      return;
    }
    setIsSubmitting(true);
    try {
        await addDoc(collection(db, "plans"), {
            ...values,
            features: values.features.split(",").map((f) => f.trim()),
            createdAt: serverTimestamp(),
        });
        toast({
            title: "Plan Created!",
            description: `The "${values.planName}" plan has been successfully saved.`,
        });
        form.reset();
    } catch (error) {
        console.error("Error creating plan:", error);
        toast({
            title: "Creation Failed",
            description: "Could not save the plan to the database. Please try again.",
            variant: "destructive",
        });
    } finally {
        setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tighter">Create Subscription Plan</h1>
        <p className="text-muted-foreground">
          Define a new plan and use AI to craft the perfect description.
        </p>
      </header>
      <Card className="bg-card/50 backdrop-blur-sm">
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-8">
                    <FormField
                      control={form.control}
                      name="planName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Plan Name</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Pro Tier" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="features"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Features (comma-separated)</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="e.g., Unlimited access, Priority support, Exclusive content"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="targetAudience"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Target Audience</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Power users, Content creators" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <FormField
                        control={form.control}
                        name="planLengthMonths"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Plan Length (Months)</FormLabel>
                            <FormControl>
                                <Input type="number" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                        <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Price (USD)</FormLabel>
                            <FormControl>
                                <Input type="number" step="0.01" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    </div>
                </div>
                <div className="space-y-8">
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem className="h-full flex flex-col">
                          <FormLabel>AI-Generated Description</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Click the button below to generate a description..."
                              className="flex-1 resize-none"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                </div>
              </div>

                <div className="flex justify-between items-center">
                   <Button
                        type="button"
                        variant="outline"
                        onClick={handleGenerateDescription}
                        disabled={isGenerating || isSubmitting}
                        className="neon-glow-hover"
                      >
                        {isGenerating ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Wand2 className="mr-2 h-4 w-4" />
                        )}
                        Generate Description
                    </Button>
                    <Button type="submit" disabled={isSubmitting || isGenerating} className="neon-glow-hover">
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Create Plan
                    </Button>
                </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
