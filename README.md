# Mahiru Desktop Assistant

A warm, quiet desktop space for focus sessions, everyday tasks, quick notes, and a friendly offline chat companion.

## Features

- **Pomodoro focus timer** with start, pause, reset, and desktop completion notifications.
- **To-do list** with task creation, completion, deletion, and progress tracking.
- **Quick notes** saved automatically on this device.
- **Assistant chat** with a small offline set of supportive responses. No AI provider is connected yet.
- **System monitor** showing live CPU and memory use in the Electron desktop app.
- **Light and evening themes** plus notification preferences.

Tasks, notes, and theme preference are stored in the app's local browser profile. The CPU and memory panel requires the Electron app; it is hidden when running the web renderer without Electron.

## Run locally

```sh
npm install
npm run dev
```

## Build

```sh
npm run build
```

The build runs TypeScript and Vite before packaging with electron-builder. Packaging may need network access to download the matching Electron runtime.

## Built with

Electron, AnimeJS, React, TypeScript, Vite, Tailwind CSS, and Lucide.
