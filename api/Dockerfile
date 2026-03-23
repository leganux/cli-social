FROM oven/bun:1 as base
WORKDIR /usr/src/app

# Install Node.js 24
RUN apt-get update && apt-get install -y curl
RUN curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
RUN apt-get install -y nodejs

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN bun install

# Copy the rest of the application
COPY . .

EXPOSE 3000

# Start the application using Bun
CMD ["bun", "start"]
