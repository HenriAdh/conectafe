import { ChurchForm } from "@/components/church-form";

export default function NewChurchPage() {
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-6 text-2xl font-bold">Cadastrar igreja</h1>
      <ChurchForm />
    </div>
  );
}
