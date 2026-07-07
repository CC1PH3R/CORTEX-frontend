export type ClientFormData = {
  account: string;
  username: string;
  password: string;
  phone: string;
  location: string;
  packageId: string;
  service: string;
};

export type ClientFormFieldErrors = Record<string, string>;

export type ClientFormFieldChangeHandler = (
  e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
) => void;
