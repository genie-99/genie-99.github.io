---
title: "What Docker is"
pubDate: 2026-12-29
tags: [docker]
---

Docker is a tool that creates, runs, and manages containers. A container runs an application together with the files, libraries, and settings it needs.

It matters because an application can work on my computer but fail on a server that has different library versions. With Docker, both run the application with the same versions.

## One package: the image

The files, libraries, and settings are bundled into one package, called an image. The image and the container are different things:

- **Image**: a read-only package. It does not run by itself.
- **Container**: a running process that Docker starts from an image. One image can start many containers.

A text file called a `Dockerfile` lists the steps to build an image. This one is for a small Node.js app:

```dockerfile
FROM node:24
WORKDIR /app
COPY . .
RUN npm install
CMD ["node", "server.js"]
```

```sh
docker build -t my-app:1.0 .   # make an image from the Dockerfile
docker run my-app:1.0          # start a container from the image
```

## Three features of an image

- **Immutable**: an image does not change after it is built. To change my code or a library, I build a new image. Files that a running container writes do not go into the image.
- **Layered**: an image is a stack of layers. Each `Dockerfile` step that changes files, such as `COPY` or `RUN`, adds a layer with only those changes. If I edit my code and build again, Docker reuses the `node:24` layers.
- **Easy to distribute**: I can upload an image to a registry, such as Docker Hub, with `docker push`. Another machine downloads it with `docker pull`, and it skips the layers it already has.

## Why containers are useful

- **Lightweight**: containers share the kernel of the host operating system (OS). A virtual machine needs its own full OS, so it usually takes more space and starts more slowly.
- **Isolated**: each container has its own file system, network, and processes. Two applications can use different versions of the same library on one machine.
- **Portable**: the same image runs on my computer, a test server, or a cloud server. The image must match the CPU type, such as ARM64 or AMD64.

## Versions and updates

Each image can have a tag, such as `1.0` or `1.1`. To update an application, I build an image with a new tag and replace the old container with a new one. If the new version has a problem, I can start a container from the old image again.

Docker does not update a running container by itself. Tools such as Docker Compose or Kubernetes can automate the replacement.
