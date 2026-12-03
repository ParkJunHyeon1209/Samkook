import { accessoryImages } from "./products";
import { dimensionTableGroups as groups } from "./dimensionTableGroups";
import jackAdditionalImage from "../assets/images/products/jack-additional.webp";

export const dimensionTableGroups = groups.map((group) => {
  if (group.slug !== "accessories") return group;

  return {
    ...group,
    tables: group.tables.map((table) => ({
      ...table,
      representativeImage: accessoryImages[table.title],
      additionalImages: table.slug === "accessory-1" ? [jackAdditionalImage] : undefined,
    })),
  };
});

export function getDimensionTable(groupSlug, tableSlug) {
  const group = dimensionTableGroups.find((item) => item.slug === groupSlug);
  const table = group?.tables.find((item) => item.slug === tableSlug || item.previousSlugs?.includes(tableSlug));
  return table ? { group, table } : null;
}
