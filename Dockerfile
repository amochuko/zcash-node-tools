# ----- Base --------
FROM node:20-bookworm-slim AS base 

WORKDIR /app

# Avoid running as root later
RUN apt-get update && apt-get install -y \
  ca-certificates \ 
  dumb-init \
  && rm -rf /var/lib/apt/lists/*

# ---- Dependencies -------
FROM base AS deps 

COPY package.json package-lock.json ./
RUN npm ci 

# ----- Build ----
FROM deps AS build 

COPY turbo.json ./
COPY packages ./packages
COPY apps ./apps

RUN npm run build 

# ----- Runtine ------
FROM base AS runtime

ENV NODE_ENV=production

# CREATE non-root user
RUN useradd -m botuser
USER botuser

WORKDIR /app 

COPY --from=build /app ./
COPY --from=deps /app/node_modules ./node_modules

ENTRYPOINT [ "dumb-init" , '--']
CMD [ "node", "apps/discord-bot/dist/index.js" ]
