"use client";

import { useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Loader2, ExternalLink } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { ContactHero } from "@/components/contact/ContactHero";
import { GetInTouchSection } from "@/components/contact/GetInTouchSection";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import type { PricingPackage } from "@/schemas/content/pricing.schema";
import type { ContactContentInput } from "@/schemas/content/contact.schema";
import { hasCmsContact } from "@/schemas/content/contact.schema";
import {
  createContactFormSchema,
  toContactSubmissionPayload,
  type ContactFormValues,
} from "@/schemas/contact-form.schema";
import { cn } from "@/lib/utils";

interface ContactPageClientProps {
  packages: PricingPackage[];
  content: ContactContentInput | null;
}

const defaultTimezone =
  typeof Intl !== "undefined"
    ? Intl.DateTimeFormat().resolvedOptions().timeZone
    : "";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">{message}</p>;
}

export default function ContactPageClient({ packages, content }: ContactPageClientProps) {
  const { t, i18n } = useTranslation();
  const searchParams = useSearchParams();
  const isAr = i18n.language?.startsWith("ar");
  const useCms = hasCmsContact(content);

  const labels = useCms
    ? {
        name:    isAr ? content!.formFields.nameAR : content!.formFields.nameEN,
        email:   isAr ? content!.formFields.emailAR : content!.formFields.emailEN,
        service: isAr ? content!.formFields.serviceAR : content!.formFields.serviceEN,
        message: isAr ? content!.formFields.messageAR : content!.formFields.messageEN,
        submit:  isAr ? content!.formFields.submitAR : content!.formFields.submitEN,
      }
    : null;

  const bookingUrl = content?.bookingUrl?.trim() || "";

  const schema = useMemo(() => createContactFormSchema(t), [t]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(schema) as never,
    defaultValues: {
      mode: "message",
      name: "",
      email: "",
      phone: "",
      packageId: "",
      messageBody: "",
      preferredDate: "",
      preferredTime: "",
      timezone: defaultTimezone,
    },
  });

  const mode = watch("mode");

  useEffect(() => {
    const pkg = searchParams.get("package");
    if (pkg) {
      setValue("packageId", pkg);
    }
  }, [searchParams, setValue]);

  async function onSubmit(values: ContactFormValues) {
    const locale = i18n.language?.startsWith("ar") ? "ar" : "en";
    const payload = toContactSubmissionPayload(values, locale);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          typeof data.error === "string" ? data.error : t("contact.errorMessage")
        );
      }

      toast.success(t("contact.successMessage"));
      reset({
        mode: values.mode,
        name: "",
        email: "",
        phone: "",
        packageId: searchParams.get("package") ?? "",
        messageBody: "",
        preferredDate: "",
        preferredTime: "",
        timezone: defaultTimezone,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("contact.errorMessage"));
    }
  }

  function handleModeChange(value: string) {
    setValue("mode", value as ContactFormValues["mode"], { shouldValidate: false });
    clearErrors(["messageBody", "phone", "preferredDate", "preferredTime"]);
  }

  const inputClass =
    "w-full rounded-lg border border-border-custom px-4 py-3 h-auto focus-visible:ring-2 focus-visible:ring-primary dark:bg-sop-bg dark:border-sop-border dark:text-sop-foreground dark:placeholder:text-sop-subtle dark:focus-visible:ring-sop-purple/20";

  return (
    <>
      {useCms && content ? (
        <ContactHero data={content.hero} />
      ) : (
        <PageHero
          titleKey="contact.pageTitle"
          subtitleKey="contact.subtitle"
          breadcrumbKey="contact.breadcrumb"
        />
      )}

      <section className="section-padding bg-white dark:bg-sop-bg">
        <div className="section-container">
          <div className="grid gap-12 lg:grid-cols-2">
            <Card className="sop-card">
              <CardContent className="pt-6">
                <Tabs value={mode} onValueChange={handleModeChange} className="w-full">
                  <TabsList className="mb-6 grid w-full grid-cols-2">
                    <TabsTrigger value="message">{t("contact.modeMessage")}</TabsTrigger>
                    <TabsTrigger value="call">{t("contact.modeCall")}</TabsTrigger>
                  </TabsList>

                  <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                    <div>
                      <Label htmlFor="name">{labels?.name ?? t("contact.formName")}</Label>
                      <Input
                        id="name"
                        type="text"
                        autoComplete="name"
                        className={cn(inputClass, "mt-2")}
                        {...register("name")}
                      />
                      <FieldError message={errors.name?.message} />
                    </div>

                    <div>
                      <Label htmlFor="email">{labels?.email ?? t("contact.formEmail")}</Label>
                      <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        className={cn(inputClass, "mt-2")}
                        {...register("email")}
                      />
                      <FieldError message={errors.email?.message} />
                    </div>

                    <div>
                      <Label htmlFor="phone">
                        {mode === "call"
                          ? t("contact.formPhoneRequired")
                          : t("contact.formPhone")}
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        autoComplete="tel"
                        className={cn(inputClass, "mt-2")}
                        {...register("phone")}
                      />
                      <FieldError message={errors.phone?.message} />
                    </div>

                    <div>
                      <Label htmlFor="package">
                        {labels?.service ?? t("contact.formPackage")}
                      </Label>
                      <select
                        id="package"
                        className={cn(inputClass, "mt-2 bg-white dark:bg-sop-bg")}
                        {...register("packageId")}
                      >
                        <option value="">{t("contact.selectPackage")}</option>
                        {packages.map((pkg) => (
                          <option key={pkg.id} value={pkg.id}>
                            {isAr ? pkg.nameAR : pkg.nameEN}
                          </option>
                        ))}
                      </select>
                    </div>

                    <TabsContent value="message" className="mt-0">
                      <div>
                        <Label htmlFor="message">
                          {labels?.message ?? t("contact.formMessage")}
                        </Label>
                        <textarea
                          id="message"
                          rows={5}
                          className={cn(inputClass, "mt-2 resize-none")}
                          {...register("messageBody")}
                        />
                        <FieldError message={errors.messageBody?.message} />
                      </div>
                    </TabsContent>

                    <TabsContent value="call" className="mt-0 space-y-5">
                      {bookingUrl ? (
                        <div className="rounded-lg border border-border-custom bg-surface p-5 dark:border-sop-border dark:bg-sop-surface">
                          <p className="text-sm text-muted dark:text-sop-muted mb-4">
                            {t("contact.bookingExternalHint")}
                          </p>
                          <Button asChild className="w-full sm:w-auto">
                            <a href={bookingUrl} target="_blank" rel="noopener noreferrer">
                              {t("cta.bookCall")}
                              <ExternalLink className="h-4 w-4 ms-2" />
                            </a>
                          </Button>
                        </div>
                      ) : (
                        <>
                          <div>
                            <Label htmlFor="preferredDate">{t("contact.preferredDate")}</Label>
                            <Input
                              id="preferredDate"
                              type="date"
                              className={cn(inputClass, "mt-2")}
                              {...register("preferredDate")}
                            />
                            <FieldError message={errors.preferredDate?.message} />
                          </div>
                          <div>
                            <Label htmlFor="preferredTime">{t("contact.preferredTime")}</Label>
                            <Input
                              id="preferredTime"
                              type="time"
                              className={cn(inputClass, "mt-2")}
                              {...register("preferredTime")}
                            />
                            <FieldError message={errors.preferredTime?.message} />
                          </div>
                          <div>
                            <Label htmlFor="timezone">{t("contact.timezone")}</Label>
                            <Input
                              id="timezone"
                              type="text"
                              className={cn(inputClass, "mt-2")}
                              {...register("timezone")}
                            />
                          </div>
                        </>
                      )}
                    </TabsContent>

                    <Button
                      type="submit"
                      disabled={isSubmitting || (mode === "call" && Boolean(bookingUrl))}
                      className="w-full sm:w-auto dark:shadow-sop-orange dark:hover:shadow-[0_0_32px_rgba(249,115,22,0.5)]"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 me-2 animate-spin" />
                          {t("contact.submitting")}
                        </>
                      ) : mode === "message" ? (
                        labels?.submit ?? t("cta.submit")
                      ) : bookingUrl ? (
                        t("cta.bookCall")
                      ) : (
                        t("cta.bookCall")
                      )}
                    </Button>
                  </form>
                </Tabs>
              </CardContent>
            </Card>

            {useCms && content ? (
              <GetInTouchSection data={content.getInTouch} isAr={isAr} />
            ) : (
              <GetInTouchSection
                data={{
                  headingEN: t("contact.infoTitle"),
                  headingAR: t("contact.infoTitle"),
                  email: t("contact.infoEmail"),
                  phone: t("contact.infoPhone"),
                  addressEN: t("contact.infoAddress"),
                  addressAR: t("contact.infoAddress"),
                  workingHoursEN: t("contact.officeHours"),
                  workingHoursAR: t("contact.officeHours"),
                  mapEmbedUrl:
                    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3454.0!2d31.0!3d30.0!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzDCsDAwJzAwLjAiTiAzMcKwMDAnMDAuMCJF!5e0!3m2!1sen!2seg!4v1",
                  mapDirectUrl: "https://maps.google.com/?q=Smart+Village,Cairo,Egypt",
                  mapLabelEN: "Open in Maps",
                  mapLabelAR: "فتح في الخرائط",
                  socials: [],
                }}
                isAr={isAr}
              />
            )}
          </div>
        </div>
      </section>
    </>
  );
}
