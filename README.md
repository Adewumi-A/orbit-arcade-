# ORBIT Arcade

A browser-based Brick Breaker arcade game built with HTML5, CSS3, and vanilla JavaScript, featuring canvas-based rendering and deployed using Amazon S3 static website hosting.

**[Play ORBIT](http://orbit-arcade-website.s3-website.eu-north-1.amazonaws.com/)**

## Project Overview

ORBIT is a browser-based arcade game inspired by the classic Brick Breaker format. Players control a paddle to keep a moving ball in play, break bricks, earn points, and progress through levels.

The project combines frontend development concepts with cloud deployment, demonstrating how a static web application can be built and hosted using AWS.

## Features

- Interactive paddle and ball mechanics
- Canvas-based game rendering
- Brick collision and destruction
- Score and high-score tracking
- Multiple lives and level progression
- Power-ups and particle effects
- Pause and resume functionality
- Sound controls
- Keyboard, mouse, and touch input
- Responsive interface
- Browser-based high-score persistence

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive layout |
| JavaScript | Game logic and interactions |
| Canvas API | Rendering game objects |
| Web Audio API | Generating game sound |
| LocalStorage | Saving high-score information |
| Amazon S3 | Static website hosting |

## Project Structure

```text
orbit-arcade/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

### File Responsibilities

- `index.html` — Defines the game interface and page structure.
- `style.css` — Controls the visual design, layout, and responsive styling.
- `script.js` — Handles game mechanics, animation, collision detection, scoring, and player interactions.
- `README.md` — Documents the project and its implementation.

## How It Works

### Game Rendering

The HTML5 Canvas API provides the drawing surface for the game. JavaScript uses its 2D rendering context to draw the paddle, ball, bricks, and visual effects.

### Game Loop

The application uses `requestAnimationFrame()` to continuously update game objects and render the playing area.

### Collision Detection

JavaScript checks interactions between the ball, paddle, bricks, and game boundaries to determine how the game should respond.

### Score Persistence

The browser's LocalStorage API retains high-score information between visits on the same browser. Scores are not shared across different users or devices.

## Running Locally

1. Clone or download this repository.
2. Open the project folder.
3. Open `index.html` in a modern web browser.
4. Start playing ORBIT.

No backend server or database is required to run the game locally.

## AWS Deployment

ORBIT is hosted using Amazon S3 static website hosting.

The deployment process involved:

1. Creating an S3 bucket in the `eu-north-1` region.
2. Enabling static website hosting.
3. Configuring `index.html` as the index document.
4. Configuring public read access for the website objects.
5. Uploading the HTML, CSS, and JavaScript files to the bucket.
6. Accessing the application through the S3 website endpoint.

### Deployment Architecture

```text
             User
               |
               v
          Web Browser
               |
               v
       Amazon S3 Website
               |
        -----------------
        |       |       |
      HTML     CSS   JavaScript
                        |
                 Game Engine
                        |
                 Canvas API
                        |
                   LocalStorage
```

Amazon S3 delivers the static website files, while the browser executes the game logic locally.

**Live Website:** http://orbit-arcade-website.s3-website.eu-north-1.amazonaws.com/

**AWS Region:** Europe (Stockholm)  `eu-north-1`

*Note: The current S3 website endpoint uses HTTP. HTTPS can be added through a service such as Amazon CloudFront.*

## Future Improvements

Potential extensions for the project include:

- A shared online leaderboard backed by a database.
- HTTPS delivery through Amazon CloudFront.
- Custom domain configuration.
- Additional levels and gameplay features.

## Author

Developed as a practical frontend development and AWS cloud deployment project.

**Project:** ORBIT Arcade  
**Category:** Browser-Based Game Development  
**Cloud Platform:** Amazon Web Services (AWS)

## Screenshots

### Start Screen
![ORBIT Start Screen](start.jpg)

### Gameplay
![ORBIT Gameplay](PLAYING%20GAME.jpg)

### Pause Screen
![ORBIT Pause Screen](PAUSE%20GAME.jpg)

### Game Over
![ORBIT Game Over](GAMEROVER.jpg)

### AWS S3 Deployment
![AWS S3 Static Hosting](STATICS%20HOST%20AWS.jpg)

