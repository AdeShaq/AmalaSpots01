# AmalaSpots: Your Ultimate Guide to the Best Amala Joints

![AmalaSpots Banner](https://res.cloudinary.com/dta4rqdyc/image/upload/v1757780449/Image_fx_xzzczy.png)

## Oya, Wetin Dey Happen?

You know the feeling. You're craving a hot, steamy bowl of Amala, with that perfect Gbegiri and Ewedu, topped with assorted meat that makes you want to thank your ancestors. But the question is... where you go find am?

You can ask your friend, but maybe their taste no align with your own. You can drive around, hoping for a sign. But let's be honest, life is too short for mediocre Amala.

**AmalaSpots is the answer to your prayers.**

This is not just an app; it's a community, a movement, a digital map for every Amala lover in Nigeria and across the diaspora. We are on a mission to document every legendary buka, every hidden gem, and every high-class restaurant that serves a bowl of Amala worth talking about.

This is a platform built by the community, for the community. Because finding good Amala should not be by luck, it should be by choice.

## Getting Started

This section provides instructions for setting up and running the project locally for development and testing purposes.

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed on your machine (version 18 or higher is recommended).

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd amala-spots
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

### Configuration (Environment Variables)

The application requires API keys from Google to function correctly.

1.  **Google Gemini API Key:**
    *   This key is used for all AI-powered features, including the trending spots search.
    *   You can obtain a key from the [Google AI Studio](https://aistudio.google.com/).
    *   The application expects this key to be available as an environment variable named `API_KEY`. The development server will automatically make this available to the app.

2.  **Google Maps API Key:**
    *   This key is required to display the interactive map and fetch location data from the Google Places API.
    *   You can get this key from the [Google Cloud Console](https://console.cloud.google.com/). Make sure to enable the "Maps JavaScript API" and the "Places API".
    *   Open the `index.html` file and find the following line:
        ```html
        <script async src="https://maps.googleapis.com/maps/api/js?key=AIzaSy...&libraries=places"></script>
        ```
    *   Replace `AIzaSy...` with your actual Google Maps API key.

## How to Run

Once you have completed the setup and configuration, you can start the development server:

```bash
npm run dev
```

This will start the application, and you can access it in your web browser, usually at `http://localhost:5173`.

## Architecture Overview

AmalaSpots is a modern client-side web application that directly communicates with Google's backend services.

### Tech Stack

*   **Frontend:** Built with **React** and **TypeScript** for a robust and type-safe user interface.
*   **Styling:** **Tailwind CSS** is used for creating a clean, modern, and responsive design with a utility-first approach.
*   **Artificial Intelligence:** **Google's Gemini API** powers the AI-driven search for trending spots and the conversational agent for submitting new locations.
*   **Mapping & Geolocation:** The **Google Maps Platform** (Maps JavaScript API and Places API) is used for all location-based features, including displaying maps and searching for real-world venues.

### System Diagram

The architecture is simple and serverless. The user's browser runs the React application, which then makes direct API calls to Google's services.

```
+--------------------------------+
|           User's Browser       |
|                                |
|    +------------------------+  |
|    |      React App (UI)    |  |
|    +------------------------+  |
|       |                 |      |
+-------|-----------------|------+
        |                 |
        | (HTTPS API Call)|
        |                 |
+----------------v-----------------+   +----------------v-----------------+
|      Google Gemini API          |   |   Google Maps & Places API       |
| (For AI search & conversations) |   | (For maps and location data)   |
+---------------------------------+   +----------------------------------+

```

## Features That Make Sense

*   **🔎 Intelligent Search:** Looking for Amala in Ikeja? Or maybe somewhere in Peckham? Just type it in. Our powerful search, backed by Google's AI, doesn't just look for restaurants—it scans the web for what's new, what's trending, and what people are actually talking about right now. Our AI sabi the streets!
*   **🗺️ Find Spots Near Me:** Just press one button and we'll show you the closest, verified Amala spots on a live map. No more guesswork.
*   **📝 Submit Your Spot:** You are the hero of this story! Found a new spot that slaps? Put them on the map! Add details, a photo, and share your discovery with the world. You're not just sharing a location; you're sharing happiness.
*   **✅ Become a Scout (Community Verification):** This is where the magic happens. Sign up to become a **Verified Scout**. You get the power to:
    *   **Verify spots** submitted by others.
    *   **Leave detailed reviews** and ratings.
    *   Help us maintain the quality and authenticity of our listings. A spot with a "Scout Verified" badge is a guarantee of quality.
*   **🤖 AI-Powered Agent:** Don't want to fill out a form? No wahala. Talk to our AI agent. Just describe the spot, and it will handle the rest. Submitting a spot is now as easy as sending a voice note.

## How to Join the Movement

1.  **Visit the App:** Open AmalaSpots in your browser.
2.  **Find Amala:** Start by searching your area or finding spots near you.
3.  **Become a Scout:** See that "Become a Scout" button? Click it. Sign up. Join the inner circle.
4.  **Contribute:** Submit your favourite spot. Leave a review. Help us verify locations.

## The Vision

We are starting with the simple goal of mapping every great Amala spot. But our vision is bigger. We want AmalaSpots to be the ultimate guide for Nigerian cuisine worldwide. From Suya to Jollof, we're coming for it all.

This is an open invitation. Whether you're a foodie, a developer, or just someone who appreciates a good meal, you have a role to play.

**Oya, make we chop!**

---

*© 2025 AmalaSpots. Connecting you to the culture, one bowl at a time.*
