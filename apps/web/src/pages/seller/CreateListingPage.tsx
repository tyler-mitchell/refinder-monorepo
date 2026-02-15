import React from "react";
import { useNavigate } from "react-router-dom";
import { SiteHeader } from "@/components/SiteHeader";
import { geocode } from "@/lib/geocode";
import { uid } from "@/lib/format";
import { getApi } from "@/lib/apiClient";
import type { Address, ListingImage } from "@refinder/domain";

const categories = [
  "wood",
  "brick",
  "tile",
  "glass",
  "concrete",
  "metal",
  "fabrics",
  "doors",
  "windows",
  "electronics",
];

const isValidPrice = (value: string) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0;
};

export const CreateListingPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = React.useState(1);
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [category, setCategory] = React.useState("wood");
  const [price, setPrice] = React.useState("1200");
  const [images, setImages] = React.useState<ListingImage[]>([]);
  const [addressInput, setAddressInput] = React.useState("");
  const [address, setAddress] = React.useState<Address | null>(null);
  const [geocoding, setGeocoding] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const hasPrimaryImage = images.some((image) => image.isPrimary);

  const onFiles = (files: FileList | null) => {
    if (!files) return;
    const incoming = Array.from(files).slice(0, 8 - images.length);

    incoming.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const blobRef = reader.result as string;
        setImages((current) => {
          const next = [
            ...current,
            {
              id: uid(),
              blobRef,
              isPrimary: !current.some((item) => item.isPrimary),
            },
          ];
          return next;
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const setPrimary = (id: string) => {
    setImages((current) => current.map((item) => ({ ...item, isPrimary: item.id === id })));
  };

  const removeImage = (id: string) => {
    setImages((current) => {
      const next = current.filter((item) => item.id !== id);
      if (!next.some((item) => item.isPrimary) && next.length > 0) {
        next[0].isPrimary = true;
      }
      return next;
    });
  };

  const runGeocode = async () => {
    setGeocoding(true);
    setError(null);
    try {
      const resolved = await geocode(addressInput);
      setAddress(resolved);
      setAddressInput(resolved.formatted);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setGeocoding(false);
    }
  };

  const publish = async () => {
    if (!address || !isValidPrice(price) || !images.length) {
      setError("Please complete all steps before publishing.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await getApi().mutation("listings.create", {
        title: title.trim(),
        description: description.trim(),
        category,
        priceCents: Math.round(Number(price) * 100),
        address,
        images,
      });
      navigate("/marketplace/selling");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const step1Valid = title.trim().length >= 3 && description.trim().length >= 8;
  const step2Valid = images.length > 0;
  const step3Valid = Boolean(address) && Boolean(addressInput);

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-6 md:px-8">
        <div className="rounded-3xl border bg-white p-6 shadow-panel">
          <div className="mb-4 text-sm font-semibold text-slate-600">Step {step} / 3</div>

          {step === 1 ? (
            <section className="space-y-4">
              <label className="block">
                <span className="mb-1 block text-sm text-slate-600">Title</span>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={120}
                  className="w-full rounded-lg border px-3 py-2"
                  required
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm text-slate-600">Description</span>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={1500}
                  className="h-32 w-full rounded-lg border px-3 py-2"
                  required
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm text-slate-600">Category</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border px-3 py-2"
                >
                  {categories.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-sm text-slate-600">Price (USD)</span>
                <input
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  type="number"
                  min={0}
                  step={0.5}
                  className="w-full rounded-lg border px-3 py-2"
                />
              </label>

              <button
                onClick={() => setStep(2)}
                disabled={!step1Valid}
                type="button"
                className="rounded-lg bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
              >
                Continue
              </button>
            </section>
          ) : null}

          {step === 2 ? (
            <section className="space-y-4">
              <h2 className="text-xl font-semibold">Upload photos</h2>
              <p className="text-sm text-slate-500">Attach up to 8 images. They are stored locally in mock mode.</p>
              <input
                onChange={(event) => onFiles(event.target.files)}
                type="file"
                accept="image/*"
                multiple
                disabled={images.length >= 8}
              />
              <div className="grid gap-3 sm:grid-cols-3">
                {images.map((image) => (
                  <figure key={image.id} className="space-y-2">
                    <img
                      src={image.blobRef}
                      alt="listing media"
                      className="h-28 w-full rounded-lg object-cover"
                    />
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setPrimary(image.id)}
                        className="rounded-md border px-2 py-1 text-xs"
                      >
                        {image.isPrimary ? "Primary" : "Set primary"}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(image.id)}
                        className="text-xs text-rose-600"
                      >
                        Remove
                      </button>
                    </div>
                  </figure>
                ))}
              </div>
              {!hasPrimaryImage ? (
                <p className="text-sm text-amber-600">Pick a primary image.</p>
              ) : null}
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setStep(1)}
                  className="rounded-lg border px-4 py-2"
                  type="button"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  disabled={!step2Valid || !hasPrimaryImage}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
                  type="button"
                >
                  Continue
                </button>
              </div>
            </section>
          ) : null}

          {step === 3 ? (
            <section className="space-y-4">
              <h2 className="text-xl font-semibold">Where is this located?</h2>
              <label className="block">
                <span className="mb-1 block text-sm text-slate-600">Address</span>
                <input
                  value={addressInput}
                  onChange={(event) => setAddressInput(event.target.value)}
                  className="w-full rounded-lg border px-3 py-2"
                  placeholder="1200 Pine Street, Seattle, WA"
                />
              </label>
              <div className="flex gap-2">
                <button
                  onClick={runGeocode}
                  type="button"
                  className="rounded-lg border px-4 py-2"
                  disabled={geocoding || !addressInput}
                >
                  {geocoding ? "Resolving..." : "Resolve location"}
                </button>
                {address ? <p className="self-center text-sm text-slate-600">✓ {address.formatted}</p> : null}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm">
                <p><strong>Review</strong></p>
                <p>Title: {title}</p>
                <p>Category: {category}</p>
                <p>Price: ${Number(price).toFixed(2)}</p>
                <p>Images: {images.length}</p>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setStep(2)}
                  className="rounded-lg border px-4 py-2"
                  type="button"
                >
                  Back
                </button>
                <button
                  onClick={publish}
                  type="button"
                  disabled={submitting || !step3Valid}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
                >
                  {submitting ? "Publishing..." : "Publish listing"}
                </button>
              </div>
            </section>
          ) : null}

          {error ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}
        </div>
      </main>
    </div>
  );
};
