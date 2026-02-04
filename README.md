# 🐶 DogAPI Explorer

> A minimal web application to explore dog breeds and images using "The Dog API".

![Project Status](https://img.shields.io/badge/Status-Complete-green?style=flat-square)

## 📋 Description

This project allows users to browse all available dog breeds from the [Dog API](https://dog.ceo/dog-api/), filter by sub-breeds, and view random images. It is built with a focus on clean, modular **Vanilla JavaScript**.

## 🚀 Technologies Used

* **HTML5 Semantic**: Structure and layout.
* **Tailwind CSS**: Utility-first styling via CDN.
* **JavaScript**:
    * `fetch API` for remote data consumption.
    * `async/await` for asynchronous operations.
    * Class-based API wrapper (`DogAPI` class).
    * DOM Manipulation.

## 📂 Project Structure

```text
/DogAPI
│
├── index.html          # Main entry point
├── README.md           # Documentation
│
└── /js
    ├── api.js          # DogAPI class wrapper
    └── index.js        # UI logic and event handlers
```

## ✨ Features

- **List All Breeds**: Automatically fetches and populates a dropdown with all breeds.
- **Sub-breeds**: Dynamically updates to show sub-breeds if available (e.g., Hound -> Afghan).
- **Random Dog**: View a random dog image from the entire collection.
- **Single View**: Displays a large, centered random image for the selected breed, with an option to generate new ones.
