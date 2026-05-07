"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { CheckCircle } from "lucide-react";

interface Project {
  id: string;
  name: string;
}

interface Invitation {
  id: string;
  projectId: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
  project: Project;
}

export default function ManageInvitationsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [role, setRole] = useState<string>("assessee");
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/projects").then((r) => r.json()),
      fetch("/api/invitations").then((r) => r.json()),
    ])
      .then(([projectsData, invitationsData]: [Project[], Invitation[]]) => {
        setProjects(projectsData);
        setInvitations(invitationsData);
      })
      .catch((err: Error) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  async function handleSendInvitation() {
    setAlert(null);

    if (!selectedProjectId || !email.trim()) {
      setAlert({
        type: "error",
        message: "Please select a project and enter an email",
      });
      return;
    }

    try {
      const res = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: selectedProjectId,
          email: email.trim(),
          role,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to send invitation");
      }
      const created: Invitation = await res.json();
      const project = projects.find(
        (p: Project) => p.id === created.projectId
      );
      setInvitations((prev: Invitation[]) => [
        { ...created, project: project || { id: created.projectId, name: "" } },
        ...prev,
      ]);
      setAlert({ type: "success", message: "Invitation sent successfully" });
      setEmail("");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to send invitation";
      setAlert({ type: "error", message });
    }
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div>
        <nav data-testid="invitation-page-nav">
          <h2 className="text-3xl font-bold tracking-tight">
            Manage Invitations
          </h2>
        </nav>
        <p className="text-muted-foreground">
          Send and manage invitations for assessors and assessees
        </p>
      </div>
      <Separator />

      {alert?.type === "success" && (
        <Alert data-testid="invitation-created-alert">
          <CheckCircle className="h-4 w-4" />
          <AlertTitle>Success</AlertTitle>
          <AlertDescription>{alert.message}</AlertDescription>
        </Alert>
      )}

      {alert?.type === "error" && (
        <Alert data-testid="invitation-error-alert" variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{alert.message}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Send Invitation</CardTitle>
          <CardDescription>
            Select a project and invite a participant
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Project</label>
              <Select
                value={selectedProjectId}
                onValueChange={setSelectedProjectId}
              >
                <SelectTrigger data-testid="invitation-project-select">
                  <SelectValue placeholder="Select a project" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((project: Project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Email</label>
              <Input
                data-testid="invitation-email-input"
                name="email"
                placeholder="Enter email address"
                value={email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setEmail(e.target.value)
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium">Role</label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger data-testid="invitation-role-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="assessor">Assessor</SelectItem>
                  <SelectItem value="assessee">Assessee</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              data-testid="send-invitation-btn"
              onClick={handleSendInvitation}
            >
              Send Invitation
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Invitation History</CardTitle>
          <CardDescription>List of all sent invitations</CardDescription>
        </CardHeader>
        <CardContent>
          <div data-testid="invitation-list-container">
            {loading ? (
              <p data-testid="invitation-list-loading">Loading...</p>
            ) : invitations.length > 0 ? (
              <ul data-testid="invitation-list" className="space-y-2">
                {invitations.map((inv: Invitation) => (
                  <li
                    key={inv.id}
                    data-testid={`invitation-item-${inv.id}`}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div>
                      <p className="font-medium">{inv.email}</p>
                      <p className="text-sm text-muted-foreground">
                        {inv.project?.name} &middot; {inv.role}
                      </p>
                    </div>
                    <Badge
                      variant={
                        inv.status === "accepted"
                          ? "default"
                          : inv.status === "declined"
                            ? "destructive"
                            : "secondary"
                      }
                    >
                      {inv.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p data-testid="invitation-list-empty">No invitations yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
