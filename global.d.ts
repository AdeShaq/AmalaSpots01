// This file is used to declare global types, specifically for third-party libraries
// that are loaded via a <script> tag and attached to the window object.

declare global {
  interface Window {
    // Declares that the `window` object will have a property named `google` of type `any`.
    // This allows TypeScript to compile code that accesses `window.google` without errors,
    // which is necessary for the Google Maps JavaScript API.
    google: any;
    // For Web Speech API
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

// Adding this export statement turns this file into a module, which is necessary
// for the `declare global` block to be applied correctly.
export {};
