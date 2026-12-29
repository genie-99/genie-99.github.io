---
title: "What a kubeconfig file is"
pubDate: 2026-12-29
tags: [kubernetes]
---

A kubeconfig file stores the information a tool needs to connect to a [Kubernetes](/til/what-kubernetes-is/) cluster: the address of the API server and the credentials of the user.

It matters because `kubectl` reads this file before it sends a request. Without it, I would have to give the address and credentials with every command.

The default file is `~/.kube/config`, and the `KUBECONFIG` environment variable can point to other files.

## Four ways to talk to a cluster

Every request to see or change something in a cluster goes through the API server. There are four common ways to send one:

- **kubectl**: the official command-line tool, for example `kubectl get pods`.
- **Dashboard**: a web page for managing the cluster. The original Kubernetes Dashboard is no longer maintained, and the official docs now suggest Headlamp.
- **REST API**: HTTP requests sent directly to the API server, for example with `curl`.
- **SDK**: client libraries for languages such as Go, Python, and Java.

## What is in the file

```yaml
apiVersion: v1
kind: Config
clusters:
- cluster:
    server: https://api.cluster.example.com
    certificate-authority-data: <base64-encoded-ca-cert>
  name: example-cluster
contexts:
- context:
    cluster: example-cluster
    namespace: default
    user: example-user
  name: example-context
current-context: example-context
users:
- name: example-user
  user:
    client-certificate-data: <base64-encoded-client-cert>
    client-key-data: <base64-encoded-client-key>
    token: <your-authentication-token>
```

- **`apiVersion` and `kind`**: say that this file is a kubeconfig, in format version `v1`.
- **`clusters`**: where to connect. `server` is the address of the API server. `certificate-authority-data` is the certificate used to check that the server is the real one.
- **`users`**: how I prove who I am. This is a client certificate with its private key, or a token. The example shows both, but one user normally needs only one of them.
- **`contexts`**: joins one cluster, one user, and a default namespace under one name. A namespace is a named group of objects inside a cluster.
- **`current-context`**: the context `kubectl` uses when I don't choose one.

## What happens when I run a command

With the file above, `kubectl get pods` works in this order:

1. `kubectl` reads `current-context` and finds `example-context`.
2. The context gives it `example-cluster`, `example-user`, and the `default` namespace.
3. It sends the request to the `server` address, with the credentials of the user.
4. The API server checks who I am and what I am allowed to do, then returns the list of Pods.

One file can hold many clusters. `kubectl config use-context <name>` switches between them. The file can contain a private key or a token, so it should not go into a public repository.
