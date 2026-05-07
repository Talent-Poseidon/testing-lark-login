"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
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
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { CheckCircle } from "lucide-react";

// --- Schemas ---

const kamusSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  template: z.string().min(2, "Template must be at least 2 characters"),
});

const standarSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
});

const scenarioSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
});

type KamusValues = z.infer<typeof kamusSchema>;
type StandarValues = z.infer<typeof standarSchema>;
type ScenarioValues = z.infer<typeof scenarioSchema>;

// --- Submission policy ---

function validateSubmissionPolicy(
  type: string,
  data: Record<string, string | undefined>
): string | null {
  if (!data.name || data.name.trim().length < 2) {
    return `${type} name must be at least 2 characters`;
  }
  if (type === "Kamus" && (!data.template || data.template.trim().length < 2)) {
    return "Template must be at least 2 characters";
  }
  return null;
}

export default function MasterDataSetupPage() {
  const [confirmation, setConfirmation] = useState<string | null>(null);

  // --- Kamus Form ---
  const kamusForm = useForm<KamusValues>({
    resolver: zodResolver(kamusSchema),
    defaultValues: { name: "", template: "" },
  });

  async function onSubmitKamus(values: KamusValues) {
    const policyError = validateSubmissionPolicy("Kamus", values);
    if (policyError) {
      kamusForm.setError("name", { message: policyError });
      return;
    }
    const res = await fetch("/api/kamus", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const err = await res.json();
      kamusForm.setError("name", { message: err.error || "Submission failed" });
      return;
    }
    setConfirmation("Kamus submitted successfully");
    kamusForm.reset();
  }

  // --- Standar Form ---
  const standarForm = useForm<StandarValues>({
    resolver: zodResolver(standarSchema),
    defaultValues: { name: "", description: "" },
  });

  async function onSubmitStandar(values: StandarValues) {
    const policyError = validateSubmissionPolicy("Standar", values);
    if (policyError) {
      standarForm.setError("name", { message: policyError });
      return;
    }
    const res = await fetch("/api/standar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const err = await res.json();
      standarForm.setError("name", {
        message: err.error || "Submission failed",
      });
      return;
    }
    setConfirmation("Standar submitted successfully");
    standarForm.reset();
  }

  // --- Scenario Form ---
  const scenarioForm = useForm<ScenarioValues>({
    resolver: zodResolver(scenarioSchema),
    defaultValues: { name: "", description: "" },
  });

  async function onSubmitScenario(values: ScenarioValues) {
    const policyError = validateSubmissionPolicy("Scenario", values);
    if (policyError) {
      scenarioForm.setError("name", { message: policyError });
      return;
    }
    const res = await fetch("/api/scenario", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const err = await res.json();
      scenarioForm.setError("name", {
        message: err.error || "Submission failed",
      });
      return;
    }
    setConfirmation("Scenario submitted successfully");
    scenarioForm.reset();
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">
          Master Data Setup
        </h2>
        <p className="text-muted-foreground">
          Manage Kamus, Standar, and Scenario master data
        </p>
      </div>
      <Separator />

      {confirmation && (
        <Alert data-testid="submission-confirmation">
          <CheckCircle className="h-4 w-4" />
          <AlertTitle>Success</AlertTitle>
          <AlertDescription>{confirmation}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
        {/* Setup Kamus Form */}
        <Card data-testid="setup-kamus-form">
          <CardHeader>
            <CardTitle>Setup Kamus</CardTitle>
            <CardDescription>Submit Kamus data by template</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...kamusForm}>
              <form
                onSubmit={kamusForm.handleSubmit(onSubmitKamus)}
                className="space-y-4"
              >
                <FormField
                  control={kamusForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input
                          data-testid="kamus-name-input"
                          placeholder="Kamus name"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={kamusForm.control}
                  name="template"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Template</FormLabel>
                      <FormControl>
                        <Input
                          data-testid="kamus-template-input"
                          placeholder="Template identifier"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  data-testid="submit-kamus-btn"
                  className="w-full"
                >
                  Submit Kamus
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Setup Standar Form */}
        <Card data-testid="setup-standar-form">
          <CardHeader>
            <CardTitle>Setup Standar</CardTitle>
            <CardDescription>Submit Standar data</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...standarForm}>
              <form
                onSubmit={standarForm.handleSubmit(onSubmitStandar)}
                className="space-y-4"
              >
                <FormField
                  control={standarForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input
                          data-testid="standar-name-input"
                          placeholder="Standar name"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={standarForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Input
                          data-testid="standar-description-input"
                          placeholder="Optional description"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  data-testid="submit-standar-btn"
                  className="w-full"
                >
                  Submit Standar
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Setup Scenario Form */}
        <Card data-testid="setup-scenario-form">
          <CardHeader>
            <CardTitle>Setup Scenario</CardTitle>
            <CardDescription>Submit Scenario data</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...scenarioForm}>
              <form
                onSubmit={scenarioForm.handleSubmit(onSubmitScenario)}
                className="space-y-4"
              >
                <FormField
                  control={scenarioForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input
                          data-testid="scenario-name-input"
                          placeholder="Scenario name"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={scenarioForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Input
                          data-testid="scenario-description-input"
                          placeholder="Optional description"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  data-testid="submit-scenario-btn"
                  className="w-full"
                >
                  Submit Scenario
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
