import { useForm } from 'react-hook-form';
import { Loader2, Send, ShieldCheck } from 'lucide-react';

const EMPLOYMENT_TYPES = [
  'Contract Staffing',
  'Contract-to-Hire',
  'Permanent / Direct Hire',
  'IT Consulting',
  'Executive Search',
  'Dedicated / Offshore Pod',
  'RPO',
];

const StaffingRequirementForm = ({ compact = false }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      numberOfOpenings: 1,
      employmentType: 'Contract Staffing',
    },
  });

  const onSubmit = (values) => {
    const message = [
      'Hello IRONIX, I would like to submit a staffing requirement:',
      '',
      `Hiring Manager: ${values.name}`,
      `Company: ${values.company}`,
      `Work Email: ${values.workEmail}`,
      `Phone: ${values.phone}`,
      `Job Title: ${values.jobTitle}`,
      `Number of Openings: ${values.numberOfOpenings}`,
      `Employment Type: ${values.employmentType}`,
      `Required Skills: ${values.requiredSkills}`,
      `Work Location or Time Zone: ${values.workLocation}`,
      `Target Start Date: ${values.targetStartDate}`,
      `Budget or Rate: ${values.budgetOrRate || 'Not provided'}`,
      `Job Description: ${values.jobDescription}`,
      `Additional Notes: ${values.additionalNotes || 'None'}`,
    ].join('\n');

    window.location.href = `https://wa.me/916351871271?text=${encodeURIComponent(message)}`;
  };

  const inputClass =
    'w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-brand-navy placeholder:text-slate-400 focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 focus:outline-none text-sm transition';

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${compact ? '' : 'lg:grid-cols-2'} gap-4`}>
        {/* 1. Name */}
        <div>
          <label htmlFor="req-name" className="block text-xs font-semibold text-brand-navy mb-1">
            Hiring Manager Name *
          </label>
          <input
            id="req-name"
            type="text"
            aria-invalid={Boolean(errors.name)}
            {...register('name', {
              required: 'Hiring manager name is required',
              minLength: { value: 2, message: 'Name must be at least 2 characters' },
              maxLength: { value: 120, message: 'Name cannot exceed 120 characters' },
            })}
            className={inputClass}
            placeholder="Alex Morgan"
          />
          {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
        </div>

        {/* 2. Company */}
        <div>
          <label htmlFor="req-company" className="block text-xs font-semibold text-brand-navy mb-1">
            Company *
          </label>
          <input
            id="req-company"
            type="text"
            aria-invalid={Boolean(errors.company)}
            {...register('company', {
              required: 'Company name is required',
              minLength: { value: 2, message: 'Company name must be at least 2 characters' },
              maxLength: { value: 160, message: 'Company name cannot exceed 160 characters' },
            })}
            className={inputClass}
            placeholder="Acme Enterprise Systems Inc."
          />
          {errors.company && <p className="text-xs text-red-600 mt-1">{errors.company.message}</p>}
        </div>

        {/* 3. Work Email */}
        <div>
          <label htmlFor="req-email" className="block text-xs font-semibold text-brand-navy mb-1">
            Work Email *
          </label>
          <input
            id="req-email"
            type="email"
            aria-invalid={Boolean(errors.workEmail)}
            {...register('workEmail', {
              required: 'Work email is required',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Please enter a valid work email address',
              },
            })}
            className={inputClass}
            placeholder="hiring.manager@company.com"
          />
          {errors.workEmail && (
            <p className="text-xs text-red-600 mt-1">{errors.workEmail.message}</p>
          )}
        </div>

        {/* 4. Phone */}
        <div>
          <label htmlFor="req-phone" className="block text-xs font-semibold text-brand-navy mb-1">
            Phone *
          </label>
          <input
            id="req-phone"
            type="tel"
            aria-invalid={Boolean(errors.phone)}
            {...register('phone', {
              required: 'Phone number is required',
              validate: (val) => {
                const digits = (val || '').replace(/\D/g, '');
                return (
                  (digits.length >= 10 && digits.length <= 15) ||
                  'Enter a valid phone number (10 to 15 digits)'
                );
              },
            })}
            className={inputClass}
            placeholder="+1 (512) 555-0194"
          />
          {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>}
        </div>

        {/* 5. Job Title */}
        <div>
          <label htmlFor="req-jobTitle" className="block text-xs font-semibold text-brand-navy mb-1">
            Job Title *
          </label>
          <input
            id="req-jobTitle"
            type="text"
            aria-invalid={Boolean(errors.jobTitle)}
            {...register('jobTitle', {
              required: 'Job title is required',
              minLength: { value: 2, message: 'Job title must be at least 2 characters' },
            })}
            className={inputClass}
            placeholder="Senior Cloud / Full-Stack Engineer"
          />
          {errors.jobTitle && (
            <p className="text-xs text-red-600 mt-1">{errors.jobTitle.message}</p>
          )}
        </div>

        {/* 6. Number of Openings */}
        <div>
          <label htmlFor="req-openings" className="block text-xs font-semibold text-brand-navy mb-1">
            Number of Openings *
          </label>
          <input
            id="req-openings"
            type="number"
            min="1"
            max="500"
            aria-invalid={Boolean(errors.numberOfOpenings)}
            {...register('numberOfOpenings', {
              required: 'Number of openings is required',
              valueAsNumber: true,
              min: { value: 1, message: 'Minimum 1 opening is required' },
              max: { value: 500, message: 'Maximum 500 openings per submission' },
            })}
            className={inputClass}
          />
          {errors.numberOfOpenings && (
            <p className="text-xs text-red-600 mt-1">{errors.numberOfOpenings.message}</p>
          )}
        </div>

        {/* 7. Employment Type */}
        <div>
          <label htmlFor="req-type" className="block text-xs font-semibold text-brand-navy mb-1">
            Employment Type *
          </label>
          <select
            id="req-type"
            {...register('employmentType', { required: 'Employment type is required' })}
            className={inputClass}
          >
            {EMPLOYMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* 8. Required Skills */}
        <div>
          <label htmlFor="req-skills" className="block text-xs font-semibold text-brand-navy mb-1">
            Required Skills *
          </label>
          <input
            id="req-skills"
            type="text"
            aria-invalid={Boolean(errors.requiredSkills)}
            {...register('requiredSkills', {
              required: 'Required skills are needed',
              minLength: { value: 2, message: 'Please list at least one key skill' },
            })}
            className={inputClass}
            placeholder="AWS, Kubernetes, React, Node.js, TypeScript"
          />
          {errors.requiredSkills && (
            <p className="text-xs text-red-600 mt-1">{errors.requiredSkills.message}</p>
          )}
        </div>

        {/* 9. Work Location or Time Zone */}
        <div>
          <label htmlFor="req-location" className="block text-xs font-semibold text-brand-navy mb-1">
            Work Location or Time Zone *
          </label>
          <input
            id="req-location"
            type="text"
            aria-invalid={Boolean(errors.workLocation)}
            {...register('workLocation', {
              required: 'Work location or time zone is required',
              minLength: { value: 2, message: 'Please specify work location or time zone' },
            })}
            className={inputClass}
            placeholder="Remote (US EST) or Austin, TX (Hybrid)"
          />
          {errors.workLocation && (
            <p className="text-xs text-red-600 mt-1">{errors.workLocation.message}</p>
          )}
        </div>

        {/* 10. Target Start Date */}
        <div>
          <label htmlFor="req-startDate" className="block text-xs font-semibold text-brand-navy mb-1">
            Target Start Date *
          </label>
          <input
            id="req-startDate"
            type="date"
            aria-invalid={Boolean(errors.targetStartDate)}
            {...register('targetStartDate', {
              required: 'Target start date is required',
            })}
            className={inputClass}
          />
          {errors.targetStartDate && (
            <p className="text-xs text-red-600 mt-1">{errors.targetStartDate.message}</p>
          )}
        </div>
      </div>

      {/* 11. Budget or Rate (Optional) */}
      <div>
        <label htmlFor="req-budget" className="block text-xs font-semibold text-brand-navy mb-1">
          Budget or Rate <span className="text-brand-slate font-normal">(Optional)</span>
        </label>
        <input
          id="req-budget"
          type="text"
          {...register('budgetOrRate', {
            maxLength: { value: 160, message: 'Budget or rate cannot exceed 160 characters' },
          })}
          className={inputClass}
          placeholder="e.g., $75 - $95/hr W2/C2C or $150,000 - $175,000 base"
        />
        {errors.budgetOrRate && (
          <p className="text-xs text-red-600 mt-1">{errors.budgetOrRate.message}</p>
        )}
      </div>

      {/* 12. Job Description */}
      <div>
        <label htmlFor="req-description" className="block text-xs font-semibold text-brand-navy mb-1">
          Job Description *
        </label>
        <textarea
          id="req-description"
          rows={4}
          aria-invalid={Boolean(errors.jobDescription)}
          {...register('jobDescription', {
            required: 'Job description is required',
            minLength: {
              value: 20,
              message: 'Please provide at least 20 characters describing the role',
            },
            maxLength: {
              value: 5000,
              message: 'Job description cannot exceed 5000 characters',
            },
          })}
          className={inputClass}
          placeholder="Outline core technical responsibilities, architecture context, team structure, and must-have qualifications..."
        />
        {errors.jobDescription && (
          <p className="text-xs text-red-600 mt-1">{errors.jobDescription.message}</p>
        )}
      </div>

      {/* 13. Additional Notes */}
      <div>
        <label htmlFor="req-notes" className="block text-xs font-semibold text-brand-navy mb-1">
          Additional Notes <span className="text-brand-slate font-normal">(Optional)</span>
        </label>
        <textarea
          id="req-notes"
          rows={2}
          {...register('additionalNotes', {
            maxLength: {
              value: 2500,
              message: 'Additional notes cannot exceed 2500 characters',
            },
          })}
          className={inputClass}
          placeholder="Work authorization requirements, security clearances, HIPAA/SOC2 context, or interview panel availability..."
        />
        {errors.additionalNotes && (
          <p className="text-xs text-red-600 mt-1">{errors.additionalNotes.message}</p>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-brand-gradient text-white font-semibold text-sm shadow-cyan-sm hover:shadow-cyan-glow transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Opening WhatsApp...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Continue to WhatsApp</span>
            </>
          )}
        </button>

        <p className="inline-flex items-center gap-1.5 text-xs text-brand-slate">
          <ShieldCheck className="w-4 h-4 text-brand-cyan shrink-0" />
          <span>WhatsApp will open with your details. Tap Send there to submit; this website does not store them.</span>
        </p>
      </div>
    </form>
  );
};

export default StaffingRequirementForm;
