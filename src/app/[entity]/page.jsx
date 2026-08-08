"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import ClearIcon from "@mui/icons-material/Clear";

import ProtectedRoute from "@/components/ProtectedRoute";
import DataTable from "@/components/DataTable";
import EntityFormDialog from "@/components/EntityFormDialog";
import ConfirmDialog from "@/components/ConfirmDialog";
import { api } from "@/lib/apiClient";
import { getEntity } from "@/lib/entities";

function EntityPageInner({ entityKey }) {
  const entity = getEntity(entityKey);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filterValue, setFilterValue] = useState("");
  const [filterOptions, setFilterOptions] = useState([]);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState("create");
  const [activeRow, setActiveRow] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadRows() {
    setLoading(true);
    setError("");
    try {
      const path =
        filterValue && entity.filter ? entity.filter.filterEndpoint(filterValue) : entity.endpoint;
      const data = await api.get(path);
      setRows(data || []);
    } catch (err) {
      setError(err.message || "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setFilterValue("");
    loadRows();
    if (entity.filter) {
      api
        .get(entity.filter.optionsEndpoint)
        .then((data) => setFilterOptions(data || []))
        .catch(() => setFilterOptions([]));
    } else {
      setFilterOptions([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entityKey]);

  useEffect(() => {
    loadRows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterValue]);

  function openCreate() {
    setDialogMode("create");
    setActiveRow(null);
    setDialogOpen(true);
  }

  function openEdit(row) {
    setDialogMode("edit");
    setActiveRow(row);
    setDialogOpen(true);
  }

  function handleSaved() {
    setDialogOpen(false);
    loadRows();
  }

  async function handleDeleteConfirmed() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.del(`${entity.endpoint}/${deleteTarget[entity.idField]}`, { auth: true });
      setDeleteTarget(null);
      loadRows();
    } catch (err) {
      setError(err.message || "Failed to delete.");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  if (!entity) {
    return <Alert severity="error">Unknown section: {entityKey}</Alert>;
  }

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }} flexWrap="wrap" gap={2}>
        <Box>
          <Typography variant="h5" fontWeight={700}>
            {entity.label}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {entity.endpoint}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} alignItems="center">
          {entity.filter && (
            <TextField
              select
              size="small"
              label={entity.filter.label}
              value={filterValue}
              onChange={(e) => setFilterValue(e.target.value)}
              sx={{ minWidth: 220 }}
            >
              <MenuItem value="">
                <em>All</em>
              </MenuItem>
              {filterOptions.map((opt) => {
                const val = opt[entity.filter.optionValue];
                const label =
                  typeof entity.filter.optionLabel === "function"
                    ? entity.filter.optionLabel(opt)
                    : opt[entity.filter.optionLabel];
                return (
                  <MenuItem key={val} value={val}>
                    {label}
                  </MenuItem>
                );
              })}
            </TextField>
          )}
          {filterValue && (
            <Tooltip title="Clear filter">
              <IconButton size="small" onClick={() => setFilterValue("")}>
                <ClearIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="Refresh">
            <IconButton onClick={loadRows}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
            Add {entity.singular}
          </Button>
        </Stack>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <DataTable
          columns={entity.columns}
          rows={rows}
          idField={entity.idField}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
        />
      )}

      <EntityFormDialog
        open={dialogOpen}
        entity={entity}
        mode={dialogMode}
        row={activeRow}
        onClose={() => setDialogOpen(false)}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title={`Delete this ${entity.singular.toLowerCase()}?`}
        description="This action cannot be undone."
        loading={deleting}
        onConfirm={handleDeleteConfirmed}
        onClose={() => setDeleteTarget(null)}
      />
    </Box>
  );
}

export default function EntityPage() {
  const params = useParams();
  const entityKey = params.entity;
  const entity = getEntity(entityKey);

  return (
    <ProtectedRoute>
      {entity ? (
        <EntityPageInner entityKey={entityKey} />
      ) : (
        <Alert severity="warning">No such section: “{entityKey}”.</Alert>
      )}
    </ProtectedRoute>
  );
}
