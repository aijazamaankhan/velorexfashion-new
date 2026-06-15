import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const SECTIONS = [
  { title: "Homepage Banners", desc: "Hero and promotional banners (model: Banner)." },
  { title: "Collections", desc: "Curate Signature, Design, Music, Drops and Creator collections." },
  { title: "Blog Posts", desc: "Editorial content and culture stories (model: BlogPost)." },
  { title: "Newsletter", desc: "Subscriber list and broadcast campaigns." },
];

export default function AdminContentPage() {
  return (
    <div className="space-y-6">
      <h1 className="display-heading text-3xl">Content Management</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {SECTIONS.map((s) => (
          <Card key={s.title}>
            <CardHeader>
              <CardTitle>{s.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{s.desc}</CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
