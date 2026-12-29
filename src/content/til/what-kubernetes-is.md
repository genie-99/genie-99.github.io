---
title: "What Kubernetes is"
pubDate: 2026-12-29
tags: [kubernetes]
---

Kubernetes is a tool that manages many containers across many machines. A group of machines managed by Kubernetes is called a cluster, and each machine in it is a node.

It matters because Docker by itself creates and manages containers on one machine. When an application needs many containers on several servers, starting, checking, and replacing them by hand is too much work.

## What Kubernetes does

I write the state I want in a file, such as "run three copies of this container". Kubernetes compares it with what is running now and fixes the difference.

- **Deployment**: replaces old containers with a new version step by step. If the new version has a problem, I can roll back.
- **Management**: decides which node runs each container, and sends traffic to the containers that are ready.
- **Scaling**: adds or removes copies, with a command or automatically, for example based on CPU usage.
- **Recovery**: restarts a container that fails. If a node goes down, it starts replacements on other nodes.
- **Resource management**: gives containers the CPU and memory they need.

## How a cluster is built

A cluster is the whole system: the control plane plus the nodes. It can have many nodes, but it works as one system. Kubernetes manages the CPU and memory of all the nodes together, so I don't have to choose a server for each application.

![Kubernetes cluster: a control plane with the API server, etcd, scheduler, and controller managers, connected to two nodes that each run kubelet and kube-proxy](../../assets/til/what-kubernetes-is/kubernetes-cluster-architecture.png)

*Image: [Kubernetes documentation](https://kubernetes.io/docs/concepts/architecture/), CC BY 4.0*

### Control plane

The control plane manages the cluster. It keeps applications deployed and running the way I asked. It also runs on one or more nodes. These were called master nodes in the past, but the name now is control plane nodes.

- **API server** (`api`): receives every request. The other parts communicate through it.
- **etcd**: a key-value store that permanently keeps all the state and settings of the cluster.
- **Scheduler** (`sched`): chooses a node for each new Pod. A [Pod](/til/what-a-pod-is/) is a group of one or more containers that run together.
- **Controller manager** (`c-m`): compares the current state with the state I want, and works to fix the difference.
- **Cloud controller manager** (`c-c-m`, optional): connects the cluster to a cloud provider.

### Nodes

A node is a physical or virtual machine where the applications run. It is also called a worker node. The Pods, with the application containers inside them, run here.

- **kubelet**: makes sure the containers on its node are running and healthy.
- **kube-proxy** (`k-proxy`): sends the traffic for a Service to the right Pods and spreads it across them (load balancing). A Service is one fixed address for a group of Pods.

## How I talk to a cluster

Every request to see or change something in a cluster goes through the API server. The most common tool for this is `kubectl`, the official command-line tool. It finds the address of the API server and my credentials in a [kubeconfig file](/til/what-a-kubeconfig-file-is/).

## What "resource" means here

Here, a resource is something on a node that containers use up while they run. The two main ones are **CPU** and **memory (RAM)**. Every node has a fixed amount, and its containers share it.

For each container, I can set two values:

- **Request**: the amount the container needs. Kubernetes uses it to choose a node with enough room.
- **Limit**: the most the container may use.

This is a part of a Deployment file:

```yaml
spec:
  replicas: 3               # run three copies
  template:
    spec:
      containers:
        - name: my-app
          image: my-app:1.0
          resources:
            requests:
              cpu: "250m"      # 0.25 of a CPU core
              memory: "128Mi"
            limits:
              cpu: "500m"      # 0.5 of a CPU core
              memory: "256Mi"
```

Going over a limit has a different result for each one. A container that reaches its CPU limit is slowed down. A container that goes over its memory limit can be stopped.

Kubernetes also uses the word "resource" for the objects it manages, such as a Pod or a Deployment. That is a different meaning.
