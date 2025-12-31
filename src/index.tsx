import { ActionPanel, Action, List, showToast, Toast } from "@raycast/api";
import { useState, useEffect } from "react";
import { homedir } from "os";
import { readFileSync, existsSync } from "fs";
import { exec } from "child_process";

interface StorageData {
  profileAssociations?: {
    workspaces?: Record<string, string>;
  };
}

function getProjects(): string[] {
  const storagePath = `${homedir()}/Library/Application Support/Windsurf/User/globalStorage/storage.json`;
  if (!existsSync(storagePath)) return [];

  try {
    const data: StorageData = JSON.parse(readFileSync(storagePath, "utf-8"));
    const workspaces = data.profileAssociations?.workspaces || {};
    return Object.keys(workspaces)
      .map((uri) => decodeURIComponent(uri.replace("file://", "")))
      .filter((p) => existsSync(p));
  } catch {
    return [];
  }
}

export default function Command() {
  const [projects, setProjects] = useState<string[]>([]);

  useEffect(() => {
    setProjects(getProjects());
  }, []);

  const openProject = (path: string) => {
    exec(`open -a "Windsurf" "${path}"`, (err) => {
      if (err) showToast({ style: Toast.Style.Failure, title: "Failed to open" });
    });
  };

  return (
    <List searchBarPlaceholder="Search projects...">
      {projects.map((path) => (
        <List.Item
          key={path}
          title={path.split("/").pop() || path}
          subtitle={path}
          actions={
            <ActionPanel>
              <Action title="Open in Windsurf" onAction={() => openProject(path)} />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
