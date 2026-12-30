import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ErgonomiPlaceholderPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ergonomic Self-Assessment (8 Item OSHA)</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-slate-500">
        Halaman evaluasi ergonomi mandiri terpisah dari sesi layar (siap
        diimplementasikan pada DH-25 & DH-26).
      </CardContent>
    </Card>
  );
}
