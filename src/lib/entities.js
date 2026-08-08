// Config-driven CRUD definitions, one per Spring Boot resource.
//
// Field `type` values understood by <EntityFormDialog>: text | number | date | select | boolean
// Column `render(row)` is used by <DataTable> to display nested/derived values,
// since GET responses on classes/students/results come back with nested
// objects (grade, schoolClass, student, subject, term) rather than flat ids.

export const GENDERS = ["Male", "Female"];
export const ROLES = ["super_admin", "admin", "teacher", "staff"];

export const entities = {
  grades: {
    key: "grades",
    label: "Grades",
    singular: "Grade",
    endpoint: "/api/grades",
    idField: "gradeId",
    // Grade PK is client-assigned (6-13), not auto-generated - see Grade entity.
    columns: [
      { field: "gradeId", headerName: "Grade ID" },
      { field: "gradeName", headerName: "Grade Name" },
    ],
    fields: [
      {
        name: "gradeId",
        label: "Grade ID (6-13)",
        type: "number",
        required: true,
        disabledOnEdit: true,
        helperText: "Client-assigned primary key, e.g. 10",
      },
      { name: "gradeName", label: "Grade Name", type: "text", required: true },
    ],
    toFormValues: (row) => ({ gradeId: row.gradeId, gradeName: row.gradeName }),
    // POST/PUT bodies are the raw entity itself.
    toPayload: (values) => ({
      gradeId: Number(values.gradeId),
      gradeName: values.gradeName,
    }),
  },

  subjects: {
    key: "subjects",
    label: "Subjects",
    singular: "Subject",
    endpoint: "/api/subjects",
    idField: "subjectId",
    columns: [
      { field: "subjectId", headerName: "ID" },
      { field: "subjectName", headerName: "Subject Name" },
    ],
    fields: [{ name: "subjectName", label: "Subject Name", type: "text", required: true }],
    toFormValues: (row) => ({ subjectName: row.subjectName }),
    toPayload: (values) => ({ subjectName: values.subjectName }),
  },

  terms: {
    key: "terms",
    label: "Terms",
    singular: "Term",
    endpoint: "/api/terms",
    idField: "termId",
    columns: [
      { field: "termId", headerName: "ID" },
      { field: "termName", headerName: "Term Name" },
      { field: "academicYear", headerName: "Academic Year" },
      { field: "startDate", headerName: "Start Date" },
      { field: "endDate", headerName: "End Date" },
    ],
    fields: [
      { name: "termName", label: "Term Name", type: "text", required: true },
      { name: "academicYear", label: "Academic Year", type: "number", required: true },
      { name: "startDate", label: "Start Date", type: "date" },
      { name: "endDate", label: "End Date", type: "date" },
    ],
    toFormValues: (row) => ({
      termName: row.termName,
      academicYear: row.academicYear,
      startDate: row.startDate || "",
      endDate: row.endDate || "",
    }),
    toPayload: (values) => ({
      termName: values.termName,
      academicYear: Number(values.academicYear),
      startDate: values.startDate || null,
      endDate: values.endDate || null,
    }),
  },

  classes: {
    key: "classes",
    label: "Classes",
    singular: "Class",
    endpoint: "/api/classes",
    idField: "classId",
    columns: [
      { field: "classId", headerName: "ID" },
      { field: "className", headerName: "Class Name" },
      { field: "section", headerName: "Section" },
      {
        field: "grade",
        headerName: "Grade",
        render: (row) => row.grade?.gradeName || "-",
      },
      { field: "classTeacher", headerName: "Class Teacher" },
    ],
    fields: [
      {
        name: "gradeId",
        label: "Grade",
        type: "select",
        required: true,
        optionsEndpoint: "/api/grades",
        optionValue: "gradeId",
        optionLabel: (g) => g.gradeName,
      },
      {
        name: "section",
        label: "Section",
        type: "text",
        required: true,
        helperText: "Single letter, e.g. A",
      },
      { name: "className", label: "Class Name", type: "text", required: true },
      { name: "classTeacher", label: "Class Teacher", type: "text" },
    ],
    // Response has nested `grade`; ClassRequestDTO wants flat gradeId.
    toFormValues: (row) => ({
      gradeId: row.grade?.gradeId ?? "",
      section: row.section,
      className: row.className,
      classTeacher: row.classTeacher || "",
    }),
    toPayload: (values) => ({
      gradeId: Number(values.gradeId),
      section: values.section,
      className: values.className,
      classTeacher: values.classTeacher || null,
    }),
    filter: {
      label: "Filter by Grade",
      optionsEndpoint: "/api/grades",
      optionValue: "gradeId",
      optionLabel: (g) => g.gradeName,
      filterEndpoint: (val) => `/api/classes/by-grade/${val}`,
    },
  },

  students: {
    key: "students",
    label: "Students",
    singular: "Student",
    endpoint: "/api/students",
    idField: "studentId",
    columns: [
      { field: "studentId", headerName: "ID" },
      { field: "admissionNo", headerName: "Admission No" },
      {
        field: "name",
        headerName: "Name",
        render: (row) => `${row.firstName} ${row.lastName}`,
      },
      {
        field: "class",
        headerName: "Class",
        render: (row) => row.schoolClass?.className || "-",
      },
      { field: "gender", headerName: "Gender" },
      { field: "dob", headerName: "DOB" },
    ],
    fields: [
      {
        name: "classId",
        label: "Class",
        type: "select",
        required: true,
        optionsEndpoint: "/api/classes",
        optionValue: "classId",
        optionLabel: (c) => `${c.className} (${c.grade?.gradeName ?? "?"})`,
      },
      { name: "admissionNo", label: "Admission No", type: "text", required: true },
      { name: "firstName", label: "First Name", type: "text", required: true },
      { name: "lastName", label: "Last Name", type: "text", required: true },
      { name: "dob", label: "Date of Birth", type: "date", required: true },
      { name: "gender", label: "Gender", type: "select", required: true, options: GENDERS },
      { name: "guardianName", label: "Guardian Name", type: "text" },
      { name: "contactNo", label: "Contact No", type: "text" },
      { name: "address", label: "Address", type: "text", multiline: true },
      { name: "enrolledDate", label: "Enrolled Date", type: "date", required: true },
    ],
    toFormValues: (row) => ({
      classId: row.schoolClass?.classId ?? "",
      admissionNo: row.admissionNo,
      firstName: row.firstName,
      lastName: row.lastName,
      dob: row.dob || "",
      gender: row.gender || "",
      guardianName: row.guardianName || "",
      contactNo: row.contactNo || "",
      address: row.address || "",
      enrolledDate: row.enrolledDate || "",
    }),
    toPayload: (values) => ({
      classId: Number(values.classId),
      admissionNo: values.admissionNo,
      firstName: values.firstName,
      lastName: values.lastName,
      dob: values.dob,
      gender: values.gender,
      guardianName: values.guardianName || null,
      contactNo: values.contactNo || null,
      address: values.address || null,
      enrolledDate: values.enrolledDate,
    }),
    filter: {
      label: "Filter by Class",
      optionsEndpoint: "/api/classes",
      optionValue: "classId",
      optionLabel: (c) => `${c.className} (${c.grade?.gradeName ?? "?"})`,
      filterEndpoint: (val) => `/api/students/by-class/${val}`,
    },
  },

  results: {
    key: "results",
    label: "Term Results",
    singular: "Result",
    endpoint: "/api/results",
    idField: "resultId",
    columns: [
      { field: "resultId", headerName: "ID" },
      {
        field: "student",
        headerName: "Student",
        render: (row) =>
          row.student ? `${row.student.firstName} ${row.student.lastName}` : "-",
      },
      { field: "subject", headerName: "Subject", render: (row) => row.subject?.subjectName || "-" },
      { field: "term", headerName: "Term", render: (row) => row.term?.termName || "-" },
      { field: "marks", headerName: "Marks" },
      { field: "gradeLetter", headerName: "Grade" },
      { field: "examDate", headerName: "Exam Date" },
    ],
    fields: [
      {
        name: "studentId",
        label: "Student",
        type: "select",
        required: true,
        optionsEndpoint: "/api/students",
        optionValue: "studentId",
        optionLabel: (s) => `${s.firstName} ${s.lastName} (${s.admissionNo})`,
      },
      {
        name: "subjectId",
        label: "Subject",
        type: "select",
        required: true,
        optionsEndpoint: "/api/subjects",
        optionValue: "subjectId",
        optionLabel: (s) => s.subjectName,
      },
      {
        name: "termId",
        label: "Term",
        type: "select",
        required: true,
        optionsEndpoint: "/api/terms",
        optionValue: "termId",
        optionLabel: (t) => t.termName,
      },
      {
        name: "marks",
        label: "Marks",
        type: "number",
        required: true,
        helperText: "0-100",
        inputProps: { min: 0, max: 100, step: 0.01 },
      },
      { name: "gradeLetter", label: "Grade Letter", type: "text", required: true },
      { name: "examDate", label: "Exam Date", type: "date", required: true },
      { name: "remarks", label: "Remarks", type: "text", multiline: true },
    ],
    toFormValues: (row) => ({
      studentId: row.student?.studentId ?? "",
      subjectId: row.subject?.subjectId ?? "",
      termId: row.term?.termId ?? "",
      marks: row.marks ?? "",
      gradeLetter: row.gradeLetter || "",
      examDate: row.examDate || "",
      remarks: row.remarks || "",
    }),
    toPayload: (values) => ({
      studentId: Number(values.studentId),
      subjectId: Number(values.subjectId),
      termId: Number(values.termId),
      marks: Number(values.marks),
      gradeLetter: values.gradeLetter,
      examDate: values.examDate,
      remarks: values.remarks || null,
    }),
    filter: {
      label: "Filter by Student",
      optionsEndpoint: "/api/students",
      optionValue: "studentId",
      optionLabel: (s) => `${s.firstName} ${s.lastName} (${s.admissionNo})`,
      filterEndpoint: (val) => `/api/results/by-student/${val}`,
    },
  },

  users: {
    key: "users",
    label: "Users",
    singular: "User",
    endpoint: "/api/users",
    idField: "userId",
    columns: [
      { field: "userId", headerName: "ID" },
      { field: "username", headerName: "Username" },
      { field: "fullName", headerName: "Full Name" },
      { field: "email", headerName: "Email" },
      { field: "role", headerName: "Role" },
      {
        field: "isActive",
        headerName: "Active",
        render: (row) => (row.isActive ? "Yes" : "No"),
      },
    ],
    fields: [
      { name: "username", label: "Username", type: "text", required: true, disabledOnEdit: true },
      {
        name: "password",
        label: "Password",
        type: "password",
        requiredOnCreate: true,
        helperText: "Min 6 characters. Leave blank on edit to keep the current password.",
      },
      { name: "fullName", label: "Full Name", type: "text", required: true },
      { name: "email", label: "Email", type: "text" },
      { name: "role", label: "Role", type: "select", options: ROLES, required: true },
      { name: "isActive", label: "Active", type: "boolean" },
    ],
    toFormValues: (row) => ({
      username: row.username,
      password: "",
      fullName: row.fullName,
      email: row.email || "",
      role: row.role || "staff",
      isActive: row.isActive ?? true,
    }),
    // UserRequestDTO (create) vs UserUpdateDTO (edit, no username, optional password).
    toPayload: (values, mode) => {
      if (mode === "create") {
        return {
          username: values.username,
          password: values.password,
          fullName: values.fullName,
          email: values.email || null,
          role: values.role,
          isActive: values.isActive,
        };
      }
      const payload = {
        fullName: values.fullName,
        email: values.email || null,
        role: values.role,
        isActive: values.isActive,
      };
      if (values.password) payload.password = values.password;
      return payload;
    },
  },
};

export const entityList = Object.values(entities);

export function getEntity(key) {
  return entities[key];
}
