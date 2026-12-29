---
title: "What a Pod is"
pubDate: 2026-12-29
tags: [kubernetes]
---

A Pod is the smallest unit that [Kubernetes](/til/what-kubernetes-is/) creates and manages to run an application. It holds one or more containers.

It matters because Kubernetes does not manage containers directly. It manages Pods. When I need more copies of an application, Kubernetes adds more Pods, not more containers in the same Pod.

## One container in a Pod

Most Pods run only one container:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: my-app
spec:
  containers:
    - name: my-app
      image: my-app:1.0
```

I don't usually create a Pod by itself like this. I create a Deployment, and it creates the Pods and replaces them when they fail.

## More than one container

Some containers need to work closely together, so they go in the same Pod. The containers in a Pod:

- always run on the same node.
- share one IP address, so they can reach each other through `localhost`.
- can share files through a volume, which is storage that the Pod gives to its containers.

A common example is the **sidecar** pattern. The main container runs the application, and a second container, the sidecar, supports it. For example, the application writes logs to a file, and the sidecar reads the file and sends the logs to another server.

In Kubernetes, a sidecar is written under `initContainers` with `restartPolicy: Always`. It starts before the main container and keeps running until the Pod stops.

## Pods are temporary

Pods are designed to be replaced, not kept for a long time.

- **It has a unique ID (UID).** A new Pod can have the same name as an old one, but its UID is different.
- **It does not move.** A Pod gets a node once and stays there until it ends. If that node fails, the Pod is not moved to another node.
- **It does not replace itself.** Kubernetes can restart a failed container inside a Pod. But when the Pod itself is gone, something else, such as a Deployment, has to create a new one.
- **It does not keep data by itself.** Files saved inside a container are lost when the Pod is deleted. Data that must stay needs storage outside the Pod.

## The life of a Pod

A Pod starts as `Pending`, then becomes `Running`, and ends as `Succeeded` or `Failed`. These are called phases:

| Phase | What it means |
|---|---|
| `Pending` | The cluster accepted the Pod, but its containers are not ready to run yet. It is waiting for a node or downloading images. |
| `Running` | The Pod has a node, and all its containers were created. At least one is running, starting, or restarting. |
| `Succeeded` | All containers finished without an error and will not restart. |
| `Failed` | All containers stopped, and at least one ended with an error. |
| `Unknown` | Kubernetes cannot get the state of the Pod, usually because it cannot reach the node. |

`kubectl get pods` can also show `Terminating`. It means the Pod is being deleted, but it is not a phase. By default, the containers get 30 seconds to stop before they are forced to.

A web server normally stays in `Running`. `Succeeded` is for work that has an end, such as a backup.

## Try it with kubectl

These commands create a Pod that runs nginx, a web server, and then look at it:

```sh
kubectl run mypod --image nginx    # create a Pod with one nginx container
kubectl get pods                   # list Pods and their status
kubectl get pods -o wide           # also show the IP address and node
kubectl describe pod mypod         # show details and recent events
kubectl logs pod/mypod             # show what the container printed
```

If a Pod stays in `Pending`, the events in `kubectl describe` usually show why.

### Open the Pod in my browser

The IP address of a Pod is for use inside the cluster, so my browser usually cannot reach it. `port-forward` sends requests from a port on my computer to a port on the Pod:

```sh
kubectl port-forward pod/mypod 8080:80
```

Here, `8080` is the port on my computer and `80` is the port on the Pod. While the command runs, `http://localhost:8080` shows the nginx page. `Ctrl+C` stops it. This is for testing, not for real users.

### Run commands inside the container

```sh
kubectl exec -it pod/mypod -- /bin/bash
```

- **`-i`** sends what I type to the container, and **`-t`** connects a terminal.
- **`--`** separates the `kubectl` options from the command to run in the container.
- **`/bin/bash`** is the shell to open. Some small images don't have it, so I use `/bin/sh` there.

`exit` closes the shell, but the Pod keeps running. Files I change this way are lost when the container restarts, so I use `exec` mostly to find problems.

### Clean up

```sh
kubectl delete pod mypod
```

No Deployment manages this Pod, so nothing creates it again.
