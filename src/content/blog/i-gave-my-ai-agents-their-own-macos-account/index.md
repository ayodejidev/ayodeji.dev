---
title: "I gave my AI agents their own macOS account"
description: "How I separated my AI tools from my everyday account, tested file access, and started using Docker for code execution."
publishedAt: "2026-12-08T00:30:22Z"
kind: "article"
author: "Ayodeji Ogundare"
tags: ["ai-agents", "macos", "docker", "security", "developer-tools"]
featured: true
draft: false
readingMinutes: 12
cover: "./cover.png"
coverAlt: "Illustration of separate personal and coding workspaces exchanging a file."
aliases: []
related: []
---

I gave my AI coding tools their own macOS account because I didn’t want them running alongside my personal files and credentials.

Then I logged into the new account and tried opening my main home directory. Documents and Downloads were blocked, but I could still open some application directories, including ones associated with Postman.

Creating another account hadn’t given me the separation I expected.

That became the first thing I tested and fixed. From there, I set up a workspace for agent projects, kept credentials separate, and used Docker to run code with access to a limited set of files.

Here’s what I set up, what I checked, and what still needs testing.

## What I wanted to keep separate

My main account is where I do everything: development, browsing, work, and personal projects. Giving an agent a repository to work on shouldn’t mean giving it access to everything else in that account.

I split the environment into three parts:

- My main account for my everyday work and personal files.
- A standard macOS account named `agent` for AI tools and their own settings and credentials.
- Docker containers for code execution, with only the directories I choose to mount.

```text
macOS
├── Main account
│   ├── Personal and work files
│   ├── Browser sessions
│   └── Main SSH keys and credentials
│
├── agent — standard macOS account
│   ├── agent-workspace/projects/
│   ├── Separate settings and credentials
│   └── Docker containers for code execution
│       ├── Offline
│       └── Network-enabled when needed
│
└── /Users/Shared/
    ├── agent-inbox/
    └── agent-output/
```

The account and container do different jobs. The account separates the tools from my everyday environment. The container limits the files and resources available to commands running inside it. A native application running as `agent` still has that account’s permissions.

## Creating the agent account

In **System Settings → Users & Groups → Add User**, I created a standard account named `agent`.

I left it disconnected from my Apple Account and iCloud. I also kept my personal Google account, work SSO, browser sync, and password manager extensions out of its browser.

I wanted a fresh environment, without importing the sessions and credentials I was trying to keep separate.

The standard account choice matters: it lets the user install apps and change its own settings without giving it the ability to manage other users. [Apple explains the account types here.](https://support.apple.com/guide/mac-help/add-a-user-or-group-mchl3e281fc9/mac)

## Checking what the new account could read

From the `agent` account, I opened Terminal and tried listing my main home directory. In this example, replace `MAIN_USERNAME` with the account name you want to check:

```sh
ls /Users/MAIN_USERNAME
```

I could still see and open some application-related directories. I’d assumed that creating a separate account would be enough to keep the whole home directory out of reach. On my Mac, it wasn’t.

I switched back to my main account and ran:

```sh
chmod 700 "$HOME"
```

For a directory, `700` gives its owner read, write, and traversal permissions, with no access granted through the group or other permission bits.

Then I switched to `agent` and repeated the same `ls` command. This time, it returned:

```text
Permission denied
```

Exactly what I wanted.

That result told me the access attempt was blocked on my machine. It didn’t prove that every possible route into my main account had been closed.

**Before trying this on another Mac:** changing home-directory permissions can affect cross-user file sharing or applications that depend on it. macOS also supports access control lists (ACLs), so the Unix permission bits aren’t the whole picture. `chmod 700` doesn’t remove existing ACL entries or prevent privileged administrative access.

For another setup, I’d inspect the permissions and ACLs from the main account first:

```sh
ls -lde "$HOME"
```

Then I’d repeat the access test from `agent`. I wouldn’t recursively strip ACLs from a home directory to make the result look simpler. [Apple’s file-system guide covers how Unix permissions and ACLs interact.](https://developer.apple.com/library/archive/documentation/FileManagement/Conceptual/FileSystemProgrammingGuide/FileSystemDetails/FileSystemDetails.html)

## Giving projects a place to live

From the `agent` account, I created a workspace:

```sh
mkdir -p ~/agent-workspace/projects
```

This gives me one place to clone repositories and run experiments. I can put a specific checkout there instead of pointing an agent at unrelated directories on my Mac.

The folder itself doesn’t restrict a native agent’s access. The restriction comes when I mount that folder into a container and leave other directories out.

I also created two folders for exchanging files with my main account:

```sh
mkdir -p /Users/Shared/agent-inbox
mkdir -p /Users/Shared/agent-output
```

The inbox is for files I choose to provide. The output folder is for results I want to retrieve.

My first attempt used `755` permissions. That lets other users read and traverse a directory, but only its owner can write to it. It didn’t give both accounts the read-and-write access I wanted, and it wasn’t private to those two accounts.

I still need to finish and test that part. I’ve kept the proposed shared-folder permissions with the other unfinished work below.

## Keeping permissions and credentials separate

Under **System Settings → Privacy & Security**, I reviewed the agent account’s application permissions and denied access the tools didn’t need. That included Full Disk Access, Accessibility, Input Monitoring, Automation, and screen recording, along with access to personal data and devices.

I also checked **General → Login Items & Extensions** and disabled unnecessary startup applications and background services.

For credentials, I created a separate file:

```sh
touch ~/.agent-env
chmod 600 ~/.agent-env
```

Those permissions restrict ordinary file access to the owner. They don’t hide the file from other processes running as `agent`.

That distinction changes how I think about secrets in this account. I don’t want every shell session loading every credential. A task should receive only the credentials it needs, ideally through short-lived tokens or a secrets manager.

I also kept my main SSH keys out of the account:

```sh
mkdir -p ~/.ssh
chmod 700 ~/.ssh
```

If an agent needs repository access, I can give it a dedicated key or a token scoped to those repositories. It doesn’t need my main development identity or production credentials.

I configured a separate Git identity and global ignore rules too. Those help distinguish agent-generated commits and avoid accidentally staging common secret files. Ignore rules don’t protect files that are already tracked or prevent forced additions, so I still need to review changes before pushing them.

## Running code inside Docker

The separate account gives AI tools their own environment. I also wanted a way to run code without exposing everything in that account.

I installed Docker Desktop and checked the CLI from `agent`:

```sh
docker --version
```

That checks the client version. Successfully starting the container below was the useful check that the engine was working.

On macOS, Docker Desktop runs Linux containers inside a Linux VM and handles sharing host files into them. [Docker’s bind-mount documentation explains that arrangement.](https://docs.docker.com/engine/storage/bind-mounts/)

This was my basic container command, run from the `agent` account:

```sh
docker run --rm -it \
  --network none \
  --memory 2g \
  --cpus 1 \
  -v "$HOME/agent-workspace:/workspace" \
  -w /workspace \
  python:3.12-slim bash
```

It opens a Bash shell with my workspace mounted at `/workspace`, a 2 GB memory limit, and one CPU. `--rm` removes the container after it exits.

The `none` network mode leaves the container with only its loopback interface. Docker may still download a missing image before starting it; the flag doesn’t take the Docker daemon offline. For a disconnected run, the image needs to be available beforehand, with `--pull=never` to prevent a pull. [Docker documents the network mode](https://docs.docker.com/engine/network/drivers/none/) and [image-pull options](https://docs.docker.com/reference/cli/docker/container/run/).

The workspace mount is writable. That’s useful for development, but it means code inside the container can change or delete files there. I leave my main home directory, SSH configuration, and the Docker socket out of the mounts. [Bind mounts are writable by default.](https://docs.docker.com/engine/storage/bind-mounts/)

This command opens a shell for code execution. It doesn’t launch an AI agent or contain an agent application running directly on macOS. It also uses the image’s default user, which is root in this image. The more restricted version I’m considering comes later.

### Testing the workspace mount

Before opening the basic container, I created a small test project in the agent account:

```sh
mkdir -p ~/agent-workspace/projects/sandbox-test
echo "hello from agent sandbox" \
  > ~/agent-workspace/projects/sandbox-test/test.txt
```

I started the container with the basic `docker run` command above. Inside it, I ran:

```sh
cd /workspace/projects/sandbox-test
cat test.txt
```

The output was:

```text
hello from agent sandbox
```

Then I created a file inside the container:

```sh
echo "created inside container" > container-output.txt
exit
```

Back in the agent account’s macOS terminal, I read it:

```sh
cat ~/agent-workspace/projects/sandbox-test/container-output.txt
```

The output was:

```text
created inside container
```

The container could read the mounted workspace, and the file it wrote was still there after it exited. That was the result I’d set out to check.

## What I’ve tested so far

| Check | Result |
| --- | --- |
| Open my main home directory from `agent`, before changing permissions | Some application directories were accessible |
| Repeat the access attempt after `chmod 700` | The listing returned `Permission denied` |
| Read and write files through the basic Docker workspace mount | The container read the test file, and its output persisted on macOS |

These are checks of specific behaviour on my machine. I haven’t completed the tests for the shared-folder permissions or the hardened wrapper below.

## What I still need to test

### Private file exchange between the two accounts

I want both named users to be able to exchange files through the inbox and output folders, without opening those folders to every local user.

My next step is to check who owns each folder, configure private base permissions and user-specific ACLs, then test files created by each account. Directory access alone doesn’t establish that newly created files will have the permissions I expect.

That includes checking ACL inheritance. Finder’s **Apply to enclosed items** deals with existing items; I still need to verify what happens to new files. I don’t want to solve a sharing problem by making the directories world-writable.

### A more restricted Docker wrapper

My initial setup had two helper commands: `agent-docker` for offline work and `agent-docker-net` for network-enabled work. I want to replace them with one command that makes the network choice explicit.

The proposed version also runs as a non-root UID/GID, drops Linux capabilities, sets `no-new-privileges`, and makes the container’s root filesystem read-only. It gives `/tmp` temporary storage and mounts only the workspace, inbox, and output folders.

I haven’t validated this version yet. I’m calling it `agent-docker-next` here to keep it separate from the helpers used in my original setup.

<details>
<summary>The proposed wrapper</summary>

This is the script I plan to test, saved as `~/bin/agent-docker-next` in the agent account:

```sh
#!/bin/zsh
set -e

MODE="${1:-offline}"

case "$MODE" in
  offline)
    NETWORK="none"
    ;;
  online)
    NETWORK="bridge"
    ;;
  *)
    echo "Usage: agent-docker-next [offline|online]"
    exit 1
    ;;
esac

docker run --rm -it \
  --name agent-sandbox-next \
  --network "$NETWORK" \
  --memory 4g \
  --cpus 2 \
  --pids-limit 128 \
  --cap-drop ALL \
  --security-opt no-new-privileges \
  --read-only \
  --tmpfs /tmp:rw,nosuid,nodev,size=256m \
  --user "$(id -u):$(id -g)" \
  -e HOME=/tmp \
  -v "$HOME/agent-workspace:/workspace" \
  -v "/Users/Shared/agent-inbox:/input:ro" \
  -v "/Users/Shared/agent-output:/output" \
  -w /workspace \
  python:3.12-slim bash
```

Once the file exists, these commands would make it executable and start it in either mode:

```sh
chmod +x ~/bin/agent-docker-next
~/bin/agent-docker-next offline
```

```sh
~/bin/agent-docker-next online
```

The workspace and output folders remain writable. The inbox is read-only inside the container. The fixed container name allows one instance at a time, and the resource limits don’t put a disk quota on the writable host mounts.

Matching the host’s numeric UID/GID doesn’t establish that Docker Desktop’s file sharing and macOS ACLs will behave as intended. That needs a read-and-write test. The read-only filesystem may also break tools that expect to install system packages or write elsewhere; those tools may need a purpose-built image.

The `online` mode uses Docker’s bridge network. It isn’t a domain allowlist and doesn’t limit connections to public internet destinations.

[Docker’s run reference describes these options.](https://docs.docker.com/reference/cli/docker/container/run/)

</details>

Before relying on it, I need to check the selected Docker context and engine, inspect the container configuration, and test the restrictions from inside the container:

- Confirm the effective user with `id`.
- Confirm that a write to `/input` fails.
- Check the offline network configuration and try an outbound connection.
- Inspect the mounts, read-only root filesystem, capabilities, security options, and resource limits.
- Verify that the workspace and output files are usable from macOS.

Even after those checks, the wrapper would only control the container it starts. An agent with unrestricted access to the Docker CLI could choose different mounts or options. Keeping all agent execution inside a confined environment, without the Docker socket, would need its own setup and testing.

### Cleaning up my main account

I also need to finish removing access the AI tools no longer need in my main account: application permissions, login items, background services, browser and editor extensions, and stored credentials.

I’ll check what owns each item before removing it. An application in `/Applications` may still be needed by the agent account. And deleting a local token doesn’t revoke it at its provider.

## When I’d use a separate VM

For tools I trust and understand, a dedicated account and deliberately configured containers give me a way to keep experiments away from my everyday environment.

For unfamiliar agent frameworks, arbitrary downloaded code, or tools that need broad desktop control, I’d choose a disposable VM with restricted sharing, credentials, and networking.

Neither approach means I can stop reviewing what an agent does. It can still make harmful changes within the access it has, including after following malicious instructions. I still need scoped credentials, backups, and a review of generated changes before moving them into my main environment.

The most useful part of this exercise was testing an assumption. I expected a separate account to keep my whole home directory out of reach. Trying it showed me where that expectation didn’t match my Mac’s permissions.

I want to keep experimenting with autonomous development tools. I just don’t want every experiment to inherit unrestricted access to the Mac I use for everything else.
