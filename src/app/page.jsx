"use client";

import Link from "next/link";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Avatar from "@mui/material/Avatar";
import Stack from "@mui/material/Stack";
import GradeIcon from "@mui/icons-material/StackedBarChart";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import EventNoteIcon from "@mui/icons-material/EventNote";
import ClassIcon from "@mui/icons-material/Class";
import GroupIcon from "@mui/icons-material/Group";
import AssessmentIcon from "@mui/icons-material/Assessment";
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";

import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";

const MODULES = [
  { key: "grades", label: "Grades", desc: "Manage grade levels (6–13)", icon: GradeIcon, color: "#1e3a5f" },
  { key: "subjects", label: "Subjects", desc: "Manage subjects taught", icon: MenuBookIcon, color: "#2f7a5f" },
  { key: "terms", label: "Terms", desc: "Academic terms and dates", icon: EventNoteIcon, color: "#8a5a1e" },
  { key: "classes", label: "Classes", desc: "Sections within each grade", icon: ClassIcon, color: "#5a3d8a" },
  { key: "students", label: "Students", desc: "Student records and enrollment", icon: GroupIcon, color: "#1e6f8a" },
  { key: "results", label: "Term Results", desc: "Marks per student, subject, term", icon: AssessmentIcon, color: "#8a1e3a" },
  { key: "users", label: "Users", desc: "Admin & staff accounts", icon: ManageAccountsIcon, color: "#3a3a3a" },
];

function DashboardInner() {
  const { user } = useAuth();
  return (
    <Box>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 0.5 }}>
        Welcome{user?.fullName ? `, ${user.fullName}` : ""}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Pick a section to view, add, edit or delete records.
      </Typography>
      <Grid container spacing={2}>
        {MODULES.map(({ key, label, desc, icon: Icon, color }) => (
          <Grid item xs={12} sm={6} md={4} key={key}>
            <Card variant="outlined">
              <CardActionArea component={Link} href={`/${key}`}>
                <CardContent>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar sx={{ bgcolor: color }}>
                      <Icon />
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={700}>
                        {label}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {desc}
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default function HomePage() {
  return (
    <ProtectedRoute>
      <DashboardInner />
    </ProtectedRoute>
  );
}
