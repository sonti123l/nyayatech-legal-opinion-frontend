// Splits draft fields into filled / missing groups (deduplicated by field_key).
export const getFieldGroups = (fieldsData: any) => {
  const fields: any[] = fieldsData?.data?.fields_data ?? [];
  const dedupe = (list: any[]) => [
    ...new Map(list.map((f) => [String(f?.field_key ?? "").trim(), f])).values(),
  ];

  const filled = fields.filter((f) => String(f?.value ?? "").trim() !== "");
  const missing = fields.filter((f) => String(f?.value ?? "").trim() === "");

  return {
    filled,
    missing,
    filledFieldsRemoveDuplicates: dedupe(filled),
    missingFieldsRemoveDuplicates: dedupe(missing),
  };
};
