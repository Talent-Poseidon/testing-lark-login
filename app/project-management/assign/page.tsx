"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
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
import { CheckCircle } from "lucide-react";

interface Project {
  id: string;
  name: string;
}

interface User {
  id: string;
  name: string | null;
  email: string | null;
}

interface AssessorAssignment {
  id: string;
  projectId: string;
  assessorId: string;
  createdAt: string;
  project: Project;
  assessor: User;
}

export default function AssignAssessorPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [assignments, setAssignments] = useState<AssessorAssignment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [selectedAssessorId, setSelectedAssessorId] = useState<string>("");
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/projects").then((r) => r.json()),
      fetch("/api/users").then((r) => r.json()),
      fetch("/api/assessor-assignments").then((r) => r.json()),
    ])
      .then(
        ([projectsData, usersData, assignmentsData]: [
          Project[],
          User[],
          AssessorAssignment[],
        ]) => {
          setProjects(projectsData);
          setUsers(Array.isArray(usersData) ? usersData : []);
          setAssignments(assignmentsData);
        }
      )
      .catch((err: Error) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  async function handleAssign() {
    setAlert(null);

    if (!selectedProjectId || !selectedAssessorId) {
      setAlert({
        type: "error",
        message: "Please select a project and an assessor",
      });
      return;
    }

    try {
      const res = await fetch("/api/assessor-assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: selectedProjectId,
          assessorId: selectedAssessorId,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to assign assessor");
      }
      const created: AssessorAssignment = await res.json();
      const project = projects.find(
        (p: Project) => p.id === created.projectId
      );
      const assessor = users.find(
        (u: User) => u.id === created.assessorId
      );
      setAssignments((prev: AssessorAssignment[]) => [
        {
          ...created,
          project: project || { id: created.projectId, name: "" },
          assessor: assessor || {
            id: created.assessorId,
            name: null,
            email: null,
          },
        },
        ...prev,
      ]);
      setAlert({
        type: "success",
        message: "Assessor assigned successfully",
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to assign assessor";
      setAlert({ type: "error", message });
    }
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div>
        <nav data-testid="assign-page-nav">
          <h2 className="text-3xl font-bold tracking-tight">
            Assign Assessor
          </h2>
        </nav>
        <p className="text-muted-foreground">
          Assign assessors to projects for evaluation
        </p>
      </div>
      <Separator />

      {alert?.type === "success" && (
        <Alert data-testid="assign-created-alert">
          <CheckCircle className="h-4 w-4" />
          <AlertTitle>Success</AlertTitle>
          <AlertDescription>{alert.message}</AlertDescription>
        </Alert>
      )}

      {alert?.type === "error" && (
        <Alert data-testid="assign-error-alert" variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{alert.message}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Assign Assessor to Project</CardTitle>
          <CardDescription>
            Select a project and an assessor to create an assignment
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
                <SelectTrigger data-testid="assign-project-select">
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
              <label className="text-sm font-medium">Assessor</label>
              <Select
                value={selectedAssessorId}
                onValueChange={setSelectedAssessorId}
              >
                <SelectTrigger data-testid="assign-assessor-select">
                  <SelectValue placeholder="Select an assessor" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user: User) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name || user.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              data-testid="assign-assessor-btn"
              onClick={handleAssign}
            >
              Assign Assessor
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Current Assignments</CardTitle>
          <CardDescription>
            List of assessor assignments across projects
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div data-testid="assign-list-container">
            {loading ? (
              <p data-testid="assign-list-loading">Loading...</p>
            ) : assignments.length > 0 ? (
              <ul data-testid="assign-list" className="space-y-2">
                {assignments.map((a: AssessorAssignment) => (
                  <li
                    key={a.id}
                    data-testid={`assign-item-${a.id}`}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div>
                      <p className="font-medium">
                        {a.assessor?.name || a.assessor?.email || "Unknown"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {a.project?.name}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p data-testid="assign-list-empty">No assignments yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
