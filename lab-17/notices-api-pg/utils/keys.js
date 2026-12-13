// A name's key ignores capitals, accents, commas and word order: "Dizon, Ana" and "ana dizon" match.
exports.nameKey = (name) =>
  String(name)
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/).filter(Boolean)
    .sort()
    .join(" ");

// An ID number's key keeps only letters and digits, in capitals: "2024-0001" and "2024 0001" match.
exports.idKey = (id) => String(id).toUpperCase().replace(/[^A-Z0-9]/g, "");
