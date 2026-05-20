# syntax=docker/dockerfile:1
FROM node:24-alpine

RUN apk add --no-cache git curl bash libc6-compat

RUN npm install -g pnpm

ENV TZ=UTC
ENV NODE_ENV=development
ENV NEXT_TELEMETRY_DISABLED=1

RUN mkdir -p /workspaces/Web-infraestructura && chown node:node /workspaces/Web-infraestructura
USER node
WORKDIR /workspaces/Web-infraestructura
EXPOSE 8000
