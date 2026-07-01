export const CONTENT_TYPES = [
  { value: "blog", label: "Blog Post" },
  { value: "tweet", label: "Tweet / X Post" },
  { value: "linkedin", label: "LinkedIn Post" },
  { value: "email", label: "Email" },
  { value: "caption", label: "Social Caption" },
  { value: "product", label: "Product Description" },
];

export const TONES = [
  { value: "professional", label: "Professional" },
  { value: "casual", label: "Casual" },
  { value: "friendly", label: "Friendly" },
  { value: "witty", label: "Witty" },
  { value: "persuasive", label: "Persuasive" },
  { value: "informative", label: "Informative" },
];

export const CONTENT_TYPE_VALUES = CONTENT_TYPES.map((c) => c.value);
export const TONE_VALUES = TONES.map((t) => t.value);
