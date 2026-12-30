import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ProfilPlaceholderPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Profil & Preferensi</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-slate-500">
        Pengelolaan profil (Simpan Eksplisit) dan preferensi target/pengingat
        (Auto-Save & Reset Default) siap diimplementasikan pada DH-29 & DH-30.
      </CardContent>
    </Card>
  );
}
