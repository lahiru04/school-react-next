"use client";

import { useEffect, useMemo, useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import Stack from "@mui/material/Stack";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import Box from "@mui/material/Box";
import { api } from "@/lib/apiClient";

function buildInitialValues(entity, mode, row) {
  if (mode === "edit" && row) return entity.toFormValues(row);
  const values = {};
  entity.fields.forEach((f) => {
    values[f.name] = f.type === "boolean" ? true : "";
  });
  return values;
}

export default function EntityFormDialog({ open, entity, mode, row, onClose, onSaved }) {
  const [values, setValues] = useState({});
  const [optionsByField, setOptionsByField] = useState({});
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const selectFieldsWithEndpoint = useMemo(
    () => entity.fields.filter((f) => f.type === "select" && f.optionsEndpoint),
    [entity]
  );

  useEffect(() => {
    if (!open) return;
    setValues(buildInitialValues(entity, mode, row));
    setError("");
  }, [open, entity, mode, row]);

  useEffect(() => {
    if (!open || selectFieldsWithEndpoint.length === 0) return;
    let cancelled = false;
    setLoadingOptions(true);
    Promise.all(
      selectFieldsWithEndpoint.map((f) =>
        api.get(f.optionsEndpoint).then((data) => [f.name, data || []])
      )
    )
      .then((pairs) => {
        if (cancelled) return;
        const map = {};
        pairs.forEach(([name, data]) => {
          map[name] = data;
        });
        setOptionsByField(map);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoadingOptions(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, selectFieldsWithEndpoint]);

  function setField(name, value) {
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  function isFieldRequired(f) {
    if (f.required) return true;
    if (f.requiredOnCreate && mode === "create") return true;
    return false;
  }

  function validate() {
    for (const f of entity.fields) {
      if (isFieldRequired(f)) {
        const v = values[f.name];
        if (v === undefined || v === null || v === "") {
          return `${f.label} is required.`;
        }
      }
    }
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = entity.toPayload(values, mode);
      if (mode === "create") {
        await api.post(entity.endpoint, payload, { auth: true });
      } else {
        const id = row[entity.idField];
        await api.put(`${entity.endpoint}/${id}`, payload, { auth: true });
      }
      onSaved();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {mode === "create" ? `Add ${entity.singular}` : `Edit ${entity.singular}`}
        </DialogTitle>
        <DialogContent dividers>
          {loadingOptions ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress size={28} />
            </Box>
          ) : (
            <Stack spacing={2} sx={{ mt: 0.5 }}>
              {error && <Alert severity="error">{error}</Alert>}
              {entity.fields.map((f) => {
                const disabled = mode === "edit" && f.disabledOnEdit;
                const required = isFieldRequired(f);

                if (f.type === "boolean") {
                  return (
                    <FormControlLabel
                      key={f.name}
                      control={
                        <Switch
                          checked={!!values[f.name]}
                          onChange={(e) => setField(f.name, e.target.checked)}
                        />
                      }
                      label={f.label}
                    />
                  );
                }

                if (f.type === "select") {
                  const options = f.optionsEndpoint
                    ? optionsByField[f.name] || []
                    : (f.options || []).map((o) => ({ __value: o, __label: o }));
                  return (
                    <TextField
                      key={f.name}
                      select
                      fullWidth
                      label={f.label}
                      required={required}
                      disabled={disabled}
                      value={values[f.name] ?? ""}
                      helperText={f.helperText}
                      onChange={(e) => setField(f.name, e.target.value)}
                    >
                      {options.map((opt) => {
                        const isRaw = "__value" in opt;
                        const val = isRaw ? opt.__value : opt[f.optionValue];
                        const label = isRaw
                          ? opt.__label
                          : typeof f.optionLabel === "function"
                          ? f.optionLabel(opt)
                          : opt[f.optionLabel];
                        return (
                          <MenuItem key={val} value={val}>
                            {label}
                          </MenuItem>
                        );
                      })}
                    </TextField>
                  );
                }

                return (
                  <TextField
                    key={f.name}
                    fullWidth
                    type={
                      f.type === "date" ? "date" : f.type === "password" ? "password" : f.type === "number" ? "number" : "text"
                    }
                    label={f.label}
                    required={required}
                    disabled={disabled}
                    multiline={!!f.multiline}
                    minRows={f.multiline ? 2 : undefined}
                    value={values[f.name] ?? ""}
                    helperText={f.helperText}
                    onChange={(e) => setField(f.name, e.target.value)}
                    InputLabelProps={f.type === "date" ? { shrink: true } : undefined}
                    inputProps={f.inputProps}
                  />
                );
              })}
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={saving || loadingOptions}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
