import { Building2, MapPin, Phone, ShieldCheck, Stethoscope, UserRound } from 'lucide-react';
import {
  getProfileEmergencyContacts,
  getSafeHospitalMapsLink,
  sanitizeTelHref,
  type ExpectantProfile,
} from '../../models/profile';

interface EmergencyCareCardProps {
  profile: ExpectantProfile;
}

export default function EmergencyCareCard({ profile }: EmergencyCareCardProps) {
  const hospitalName = profile.primaryHospital?.trim() || '';
  const careProvider = profile.careProvider?.trim() || '';
  const hospitalMapsLink = getSafeHospitalMapsLink(profile.primaryHospitalLocation);
  const emergencyContacts = getProfileEmergencyContacts(profile);

  const hasAnyCareInfo = Boolean(
    hospitalName || careProvider || hospitalMapsLink || emergencyContacts.length > 0,
  );

  return (
    <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-teal-50/85 via-white to-indigo-50/55 p-5 shadow-xs ring-1 ring-teal-200/70">
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-teal-200/25 blur-2xl" />

      <div className="relative z-10 flex items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-teal-600/10 text-teal-700 ring-1 ring-teal-600/15">
          <ShieldCheck size={18} />
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
            Saved Care Contacts
          </p>
          <h3 className="text-base font-bold text-slate-900">Your Care Team &amp; Hospital</h3>
        </div>
      </div>

      {!hasAnyCareInfo ? (
        <div className="relative z-10 mt-3.5 rounded-2xl bg-white/85 p-4 text-xs leading-relaxed text-slate-600 ring-1 ring-teal-100">
          No hospital or emergency contacts saved yet. You can add them anytime under{' '}
          <span className="font-semibold text-slate-800">More → Profile</span> so they stay one tap
          away on birth day.
        </div>
      ) : (
        <div className="relative z-10 mt-4 space-y-2.5">
          {hospitalName && (
            <div className="flex items-start justify-between gap-3 rounded-2xl bg-white/90 p-3.5 shadow-2xs ring-1 ring-teal-100/90">
              <div className="flex min-w-0 items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Building2 size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Primary Hospital
                  </p>
                  <p className="truncate text-sm font-semibold text-slate-900">{hospitalName}</p>
                  {hospitalMapsLink && !hospitalMapsLink.isDirectUrl && (
                    <p className="truncate text-xs text-slate-500">{hospitalMapsLink.label}</p>
                  )}
                </div>
              </div>
              {hospitalMapsLink && (
                <a
                  href={hospitalMapsLink.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-50 px-3 py-1.5 text-[11px] font-semibold text-teal-800 ring-1 ring-teal-200/80 transition hover:bg-teal-100"
                >
                  <MapPin size={12} />
                  <span>Maps</span>
                </a>
              )}
            </div>
          )}

          {careProvider && (
            <div className="flex items-center gap-2.5 rounded-2xl bg-white/90 p-3.5 shadow-2xs ring-1 ring-indigo-100/80">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                <Stethoscope size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Care Provider
                </p>
                <p className="truncate text-sm font-semibold text-slate-900">{careProvider}</p>
              </div>
            </div>
          )}

          {emergencyContacts.length > 0 && (
            <div className="space-y-2 pt-1">
              <p className="px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Key Contacts
              </p>
              {emergencyContacts.slice(0, 4).map((contact, idx) => {
                const telHref = contact.phone ? sanitizeTelHref(contact.phone) : null;
                return (
                  <div
                    key={`${contact.name}-${contact.phone}-${idx}`}
                    className="flex items-center justify-between gap-2.5 rounded-2xl bg-white/90 px-3.5 py-2.5 shadow-2xs ring-1 ring-slate-200/70"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                        <UserRound size={15} />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900">
                          {contact.name || contact.relationship || 'Contact'}
                          {contact.name && contact.relationship ? (
                            <span className="font-medium text-slate-500">
                              {' '}
                              · {contact.relationship}
                            </span>
                          ) : null}
                        </p>
                        {contact.phone && (
                          <p className="truncate text-[11px] text-slate-500">{contact.phone}</p>
                        )}
                      </div>
                    </div>
                    {telHref && (
                      <a
                        href={telHref}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-700 px-3 py-1.5 text-[11px] font-semibold text-white shadow-2xs transition hover:bg-teal-800"
                        aria-label={`Call ${contact.name || contact.relationship || 'contact'}`}
                      >
                        <Phone size={12} />
                        <span>Call</span>
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
