
const events = [
    {
        id: "event-1",
        name: "Hackathon 2026",
        description: "24-hour coding competition",
        date: "2026-12-15",
        venue: "Computer Science Block",
        capacity: 2,
        registrations: [],
        waitlist: []
    },
    {
        id: "event-2",
        name: "Tech Fest",
        description: "Annual college technology festival",
        date: "2026-12-20",
        venue: "Main Auditorium",
        capacity: 3,
        registrations: [],
        waitlist: []
    },
    {
        id: "event-3",
        name: "Photography Workshop",
        description: "Learn photography basics",
        date: "2026-12-25",
        venue: "Seminar Hall",
        capacity: 2,
        registrations: [],
        waitlist: []
    }
];

// 1. GET all events
const getAllEvents = (req, res) => {
    const result = events.map(event => ({
        id: event.id,
        name: event.name,
        description: event.description,
        date: event.date,
        venue: event.venue,
        capacity: event.capacity,
        registeredCount: event.registrations.length,
        waitlistCount: event.waitlist.length,
        availableSeats: Math.max(
            0,
            event.capacity - event.registrations.length
        )
    }));

    res.status(200).json({
        success: true,
        count: result.length,
        events: result
    });
};

// 2. GET a single event
const getEventById = (req, res) => {
    const event = events.find(e => e.id === req.params.id);

    if (!event) {
        return res.status(404).json({
            success: false,
            message: "Event not found"
        });
    }

    res.status(200).json({
        success: true,
        event: {
            ...event,
            availableSeats: Math.max(
                0,
                event.capacity - event.registrations.length
            )
        }
    });
};

// 3. POST student registration
const registerStudent = (req, res) => {
    const { studentId, studentName, email } = req.body;

    const event = events.find(e => e.id === req.params.id);

    if (!event) {
        return res.status(404).json({
            success: false,
            message: "Event not found"
        });
    }

    // Request validation
    if (!studentId || !studentName || !email) {
        return res.status(400).json({
            success: false,
            message: "studentId, studentName and email are required"
        });
    }

    if (
        typeof studentId !== "string" ||
        typeof studentName !== "string" ||
        typeof email !== "string" ||
        !studentId.trim() ||
        !studentName.trim() ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
        return res.status(400).json({
            success: false,
            message: "Please provide valid student details and email"
        });
    }

    // Prevent duplicate registration or waitlisting
    const alreadyRegistered = event.registrations.some(
        student => student.studentId === studentId.trim()
    );

    const alreadyWaitlisted = event.waitlist.some(
        student => student.studentId === studentId.trim()
    );

    if (alreadyRegistered || alreadyWaitlisted) {
        return res.status(409).json({
            success: false,
            message: "Student is already registered or waitlisted"
        });
    }

    const student = {
        studentId: studentId.trim(),
        studentName: studentName.trim(),
        email: email.trim()
    };

    // Check capacity
    if (event.registrations.length < event.capacity) {
        event.registrations.push(student);

        return res.status(201).json({
            success: true,
            message: "Student successfully registered for the event",
            status: "registered",
            student,
            availableSeats: event.capacity - event.registrations.length
        });
    }

    // Add student to waitlist
    event.waitlist.push(student);

    return res.status(202).json({
        success: true,
        message: "Event is full. Student added to waitlist",
        status: "waitlisted",
        position: event.waitlist.length,
        student
    });
};

// 4. GET registrations and waitlist
const getEventRegistrations = (req, res) => {
    const event = events.find(e => e.id === req.params.id);

    if (!event) {
        return res.status(404).json({
            success: false,
            message: "Event not found"
        });
    }

    res.status(200).json({
        success: true,
        eventId: event.id,
        eventName: event.name,
        registeredCount: event.registrations.length,
        waitlistCount: event.waitlist.length,
        registrations: event.registrations,
        waitlist: event.waitlist.map((student, index) => ({
            position: index + 1,
            ...student
        }))
    });
};

module.exports = {
    getAllEvents,
    getEventById,
    registerStudent,
    getEventRegistrations
};
