const Case = require("../models/Case");

// CREATE
exports.createCase = async (req, res) => {
  try {
    const newCase = await Case.create(req.body);
    res.status(201).json(newCase);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// READ ALL
exports.getCases = async (req, res) => {
  try {
    const cases = await Case.find().populate("clientId");
    res.json(cases);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// READ ONE
exports.getCaseById = async (req, res) => {
  const caseItem = await Case.findById(req.params.id);
  res.json(caseItem);
};

// UPDATE
exports.updateCase = async (req, res) => {
  const updated = await Case.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updated);
};

// DELETE
exports.deleteCase = async (req, res) => {
  await Case.findByIdAndDelete(req.params.id);
  res.json({ message: "Case deleted successfully" });
};