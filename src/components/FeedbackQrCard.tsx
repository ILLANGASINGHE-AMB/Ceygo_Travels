"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  QrCode,
  Download,
  Copy,
  Check,
  ExternalLink,
  MessageSquarePlus,
} from "lucide-react";

interface FeedbackQrCardProps {
  variant?: "home" | "admin";
  brandName?: string;
  logoUrl?: string;
}

export function FeedbackQrCard({
  variant = "home",
  brandName = "CeyGo Travels",
  logoUrl = "/images/logo-tp.png",
}: FeedbackQrCardProps) {
  const [feedbackUrl, setFeedbackUrl] = useState("https://ceygotravel.com/feedback");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setFeedbackUrl(`${window.location.origin}/feedback`);
    }
  }, []);

  useEffect(() => {
    if (!feedbackUrl.trim()) return;
    let cancelled = false;
    QRCode.toDataURL(feedbackUrl.trim(), {
      width: 420,
      margin: 2,
      errorCorrectionLevel: "H",
      color: {
        dark: "#002b4d",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [feedbackUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(feedbackUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadPrintableCard = async () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1000;
      canvas.height = 1320;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Crisp White Printable Card with Ocean Border
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Top Ocean Accent Bar
      const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
      grad.addColorStop(0, "#002b4d");
      grad.addColorStop(0.5, "#00a8f3");
      grad.addColorStop(1, "#005582");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, 28);
      ctx.fillRect(0, canvas.height - 28, canvas.width, 28);

      // Draw Logo
      const loadImg = (src: string) =>
        new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = src;
        });

      try {
        const logoImg = await loadImg(logoUrl);
        const maxLogoW = 360;
        const ratio = Math.min(maxLogoW / logoImg.width, 150 / logoImg.height);
        const lw = logoImg.width * ratio;
        const lh = logoImg.height * ratio;
        ctx.drawImage(logoImg, (canvas.width - lw) / 2, 90, lw, lh);
      } catch {
        ctx.fillStyle = "#002b4d";
        ctx.font = "bold 46px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(brandName, canvas.width / 2, 160);
      }

      // Heading
      ctx.fillStyle = "#002b4d";
      ctx.font = "bold 46px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Share Your Journey With Us!", canvas.width / 2, 310);

      ctx.fillStyle = "#475569";
      ctx.font = "28px sans-serif";
      ctx.fillText(
        "Scan this QR code with your phone camera to leave a review",
        canvas.width / 2,
        365
      );

      // QR Frame
      const qrBoxSize = 620;
      const qrX = (canvas.width - qrBoxSize) / 2;
      const qrY = 430;
      ctx.strokeStyle = "#bae6fd";
      ctx.lineWidth = 6;
      ctx.strokeRect(qrX, qrY, qrBoxSize, qrBoxSize);

      const hiResQr = await QRCode.toDataURL(feedbackUrl.trim(), {
        width: 580,
        margin: 2,
        errorCorrectionLevel: "H",
        color: { dark: "#002b4d", light: "#ffffff" },
      });
      const qrImg = await loadImg(hiResQr);
      ctx.drawImage(qrImg, qrX + 20, qrY + 20, 580, 580);

      // Stars & Footer URL
      ctx.fillStyle = "#f59e0b";
      ctx.font = "56px sans-serif";
      ctx.fillText("★ ★ ★ ★ ★", canvas.width / 2, 1140);

      ctx.fillStyle = "#006c96";
      ctx.font = "bold 24px monospace";
      ctx.fillText(feedbackUrl.trim(), canvas.width / 2, 1215);

      const link = document.createElement("a");
      link.download = "ceygo-travels-feedback-qr-card.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      // Fallback: download raw QR PNG
      if (qrDataUrl) {
        const link = document.createElement("a");
        link.download = "ceygo-travels-feedback-qr.png";
        link.href = qrDataUrl;
        link.click();
      }
    }
  };

  if (variant === "admin") {
    return (
      <div className="rounded-3xl border border-sky-200/80 bg-gradient-to-br from-white to-sky-50/50 p-6 shadow-sm">
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          <div className="flex shrink-0 flex-col items-center">
            <div className="flex h-44 w-44 items-center justify-center overflow-hidden rounded-2xl border-2 border-sky-100 bg-white p-2 shadow-sm">
              {qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt="Guest Feedback QR Code"
                  className="h-full w-full object-contain"
                />
              ) : (
                <QrCode className="h-14 w-14 text-slate-300" />
              )}
            </div>
            <span className="mt-2 text-[11px] font-bold text-[#006c96]">
              Scan to Open /feedback
            </span>
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#005582]">
              <QrCode className="h-3.5 w-3.5" />
              Guest Feedback QR Code Studio
            </span>
            <h3 className="text-lg font-extrabold text-[#002b4d]">
              Collect Live Guest Reviews via QR Code
            </h3>
            <p className="text-xs leading-relaxed text-slate-600">
              Share or print this Admin-only QR card for your clients at the end of
              their tour. Guests scan it to submit their Name, Country (with flag),
              Feedback, and 5-Star rating—each submission enters your{" "}
              <strong>Pending Approval</strong> queue below so you can{" "}
              <strong>Approve</strong> (publish to website) or{" "}
              <strong>Decline</strong> it.
            </p>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
                QR Destination URL (edit before printing for production domain)
              </label>
              <input
                type="url"
                value={feedbackUrl}
                onChange={(e) => setFeedbackUrl(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-xs text-slate-800 outline-none focus:border-[#00a8f3]"
              />
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleDownloadPrintableCard}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#003b66] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#005582]"
              >
                <Download className="h-3.5 w-3.5" />
                Download Printable QR Card (PNG)
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copied ? "Copied!" : "Copy Feedback Link"}
              </button>
              <Link
                href="/feedback"
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-4 py-2.5 text-xs font-bold text-[#005582] hover:bg-sky-100"
              >
                Open Form
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-12 max-w-3xl rounded-3xl border border-sky-200/80 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
        <div className="flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-sky-100 bg-white p-2 shadow-sm">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt="Scan QR code to leave CeyGo Travels feedback"
              className="h-full w-full object-contain"
            />
          ) : (
            <QrCode className="h-12 w-12 text-sky-300" />
          )}
        </div>

        <div className="flex-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0076b3]">
            <QrCode className="h-3.5 w-3.5" />
            Scan & Share Your Story
          </span>
          <h3 className="mt-2.5 text-xl font-extrabold text-[#002b4d]">
            Traveled With {brandName}? Leave Your Feedback!
          </h3>
          <p className="mt-1.5 text-sm text-slate-600">
            Scan this QR code with your phone camera—or tap the button below—to rate
            your journey and see your review featured right here.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3 sm:justify-start">
            <Link
              href="/feedback"
              className="inline-flex items-center gap-2 rounded-full bg-[#003b66] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#005791] sm:text-sm"
            >
              <MessageSquarePlus className="h-4 w-4 text-sky-300" />
              Leave Your Review
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
