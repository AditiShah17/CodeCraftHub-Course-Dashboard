const express = require("express");
const { readData, writeData } = require("../utils/fileStore");
const router = express.Router();

const validStatuses = ["Not Started", "In Progress", "Completed"];
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(dateString) {
  // Ensure the date matches YYYY-MM-DD and is a real date.
  if (!datePattern.test(dateString)) {
    return false;
  }

  const date = new Date(dateString);
  return (
    date instanceof Date &&
    !Number.isNaN(date.valueOf()) &&
    date.toISOString().startsWith(dateString)
  );
}

function validateCourse(course) {
  if (!course.name || typeof course.name !== "string") {
    return "Course name is required and must be a string.";
  }

  if (!course.description || typeof course.description !== "string") {
    return "Description is required and must be a string.";
  }

  if (
    !course.target_date ||
    typeof course.target_date !== "string" ||
    !isValidDate(course.target_date)
  ) {
    return "Target completion date is required and must use YYYY-MM-DD format.";
  }

  if (!course.status || !validStatuses.includes(course.status)) {
    return `Status is required and must be one of: ${validStatuses.join(", ")}.`;
  }

  return null;
}

function parseCourseId(idString) {
  const id = Number(idString);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// GET /courses
router.get("/", async (req, res) => {
  try {
    const courses = await readData();
    const { status } = req.query;

    if (status) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          error: `Invalid status filter. Use: ${validStatuses.join(", ")}.`,
        });
      }
      return res.json(courses.filter((course) => course.status === status));
    }

    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /courses/stats
router.get("/stats", async (req, res) => {
  try {
    const courses = await readData();
    const stats = {
      total: courses.length,
      byStatus: {
        "Not Started": 0,
        "In Progress": 0,
        Completed: 0,
      },
    };

    for (const course of courses) {
      if (validStatuses.includes(course.status)) {
        stats.byStatus[course.status] += 1;
      }
    }

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /courses/:id
router.get("/:id", async (req, res) => {
  try {
    const courseId = parseCourseId(req.params.id);
    if (!courseId) {
      return res
        .status(400)
        .json({ error: "Course id must be a positive number." });
    }

    const courses = await readData();
    const course = courses.find((item) => item.id === courseId);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }

    res.json(course);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /courses
router.post("/", async (req, res) => {
  try {
    const courses = await readData();
    const course = req.body;
    const error = validateCourse(course);
    if (error) {
      return res.status(400).json({ error });
    }

    const nextId =
      courses.length > 0 ? Math.max(...courses.map((item) => item.id)) + 1 : 1;
    const newCourse = {
      id: nextId,
      name: course.name,
      description: course.description,
      target_date: course.target_date,
      status: course.status,
      created_at: new Date().toISOString(),
    };

    courses.push(newCourse);
    await writeData(courses);
    res.status(201).json(newCourse);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /courses/:id
router.put("/:id", async (req, res) => {
  try {
    const courseId = parseCourseId(req.params.id);
    if (!courseId) {
      return res
        .status(400)
        .json({ error: "Course id must be a positive number." });
    }

    const courses = await readData();
    const existingIndex = courses.findIndex((item) => item.id === courseId);
    if (existingIndex === -1) {
      return res.status(404).json({ error: "Course not found" });
    }

    const allowedFields = ["name", "description", "target_date", "status"];
    const updatedFields = {};

    for (const key of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, key)) {
        updatedFields[key] = req.body[key];
      }
    }

    if (Object.keys(updatedFields).length === 0) {
      return res
        .status(400)
        .json({ error: "At least one valid field is required to update." });
    }

    const updatedCourse = {
      ...courses[existingIndex],
      ...updatedFields,
    };

    const error = validateCourse(updatedCourse);
    if (error) {
      return res.status(400).json({ error });
    }

    courses[existingIndex] = updatedCourse;
    await writeData(courses);
    res.json(updatedCourse);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /courses/:id
router.delete("/:id", async (req, res) => {
  try {
    const courseId = parseCourseId(req.params.id);
    if (!courseId) {
      return res
        .status(400)
        .json({ error: "Course id must be a positive number." });
    }

    const courses = await readData();
    const nextCourses = courses.filter((item) => item.id !== courseId);
    if (nextCourses.length === courses.length) {
      return res.status(404).json({ error: "Course not found" });
    }

    await writeData(nextCourses);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
