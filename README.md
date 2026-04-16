# LiftLog

## Overview

LiftLog is a simple fitness web app I built using React and TypeScript. The goal was to create something where users can browse exercises, build their own workouts, and track what they’ve done.

The app uses the ExerciseDB API to pull in real exercise data, and everything runs as a single-page application with React Router.

## Live Demo
https://lift-log-rho.vercel.app/

## Features

- Filter exercises by body part
- Further refine by equipment and target muscle
- Add exercises to a workout builder
- Customize sets and reps
- Save workouts
- Automatically log workouts to a progress dashboard
- View workout history and see your most used exercise
- Data persists using localStorage

## Tech Stack

- React
- TypeScript
- React Router
- Bootstrap (for styling)
- ExerciseDB API (via RapidAPI)

## AI Use

I used AI as a support tool during development for:

- brainstorming UI improvements
- refining component structure
- debugging React/TypeScript issues
- improving documentation wording

All code was reviewed, edited, and integrated by me, and I made the final decisions about implementation.

## How to Run Locally

1. Clone the repository
2. Run `npm install`
3. Create a `.env` file and add your API key:

VITE_RAPIDAPI_KEY= your_key

4. Start the app:

npm run dev

## API

This app uses the ExerciseDB API to get:

- lists of body parts
- available equipment
- target muscles
- exercises based on filters

## State & Data

- React hooks (`useState`, `useEffect`) handle local state
- Context + reducer manage shared state (workouts and history)
- Workouts and history are saved in localStorage so they persist

## Notes / Challenges

One challenge was working with the API limitations where it only allowed for pulling no more than 10 exercises at a time. I worked around this by changing the filtering to make the UI a little more predictable.

Another challenge was structuring the app so that the workout builder state could be shared across pages, which I solved using the React Context.

## Future Improvements

- Add better pagination or infinite scroll
- Separate “save workout” vs “log workout” actions
- Add editing for past workouts
