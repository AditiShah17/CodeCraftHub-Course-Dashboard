# CodeCraftHub

CodeCraftHub is a lightweight learning management platform for developers. It provides a simple web interface and REST API for tracking courses, descriptions, target completion dates, progress status, and course history. All course data is stored locally in a JSON file, so there is no database setup required.

![alt text](dashboard.png)

## Getting started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the app:
   ```bash
   npm start
   ```
3. Open `http://localhost:3000` in your browser to use the frontend UI.

## API endpoints

- `GET /courses` - list all courses
- `GET /courses/stats` - get course statistics
- `GET /courses/:id` - get a course by id
- `POST /courses` - create a course
- `PUT /courses/:id` - update a course
- `DELETE /courses/:id` - delete a course

## Course fields

- `id` - auto-generated numeric ID
- `name` - course name (required)
- `description` - course description (required)
- `target_date` - target completion date (required, format `YYYY-MM-DD`)
- `status` - required: `Not Started`, `In Progress`, or `Completed`
- `created_at` - auto-generated timestamp when the course is created

## Data storage

Courses are stored in `data/courses.json` using plain JSON. The app reads and writes this file for every request that changes course data.

## Error handling

The API returns proper JSON errors for:

- missing or invalid required fields
- invalid course IDs
- courses that are not found
- file read/write problems
