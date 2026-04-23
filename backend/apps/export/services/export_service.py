import pandas as pd
import io


def export_leads_to_excel(leads):
    """
    Generate a comprehensive Excel file from structured lead data.
    Includes ALL hiring intelligence fields.
    """
    cleaned = []
    for lead in leads:
        cleaned.append({
            'Company': lead.get('company', ''),
            'Job Title': lead.get('job_title', ''),
            'Department': lead.get('department', ''),
            'Category': lead.get('category', ''),
            'HR Name': lead.get('hr_name', ''),
            'HR Profile URL': lead.get('hr_profile_url', ''),
            'Emails': ', '.join(lead.get('emails', [])) if isinstance(lead.get('emails'), list) else '',
            'Phones': ', '.join(lead.get('phones', [])) if isinstance(lead.get('phones'), list) else '',
            'Vacancies': lead.get('vacancies', 0),
            'Location': lead.get('location', ''),
            'Salary': lead.get('salary', ''),
            'Experience Required': lead.get('experience_required', ''),
            'Skills Required': ', '.join(lead.get('skills_required', [])) if isinstance(lead.get('skills_required'), list) else '',
            'Urgency': lead.get('urgency', ''),
            'AI Score': lead.get('ai_score', 0),
            'AI Summary': lead.get('ai_summary', ''),
            'Description': lead.get('description', '')[:500],  # Truncate for Excel
            'Post URL': lead.get('post_url', '') or lead.get('url', ''),
            'Apply Link': lead.get('apply_link', ''),
            'Source': lead.get('source', ''),
            'Likes': lead.get('engagement_likes', 0),
            'Comments': lead.get('engagement_comments', 0),
            'Posted': lead.get('posted_date', ''),
        })

    df = pd.DataFrame(cleaned)

    output = io.BytesIO()
    with pd.ExcelWriter(output, engine='openpyxl') as writer:
        df.to_excel(writer, index=False, sheet_name='Hiring Leads')

        # Auto-adjust column widths
        worksheet = writer.sheets['Hiring Leads']
        for i, col in enumerate(df.columns):
            max_len = max(df[col].astype(str).str.len().max(), len(col)) + 2
            max_len = min(max_len, 50)  # Cap width
            worksheet.column_dimensions[chr(65 + i) if i < 26 else chr(64 + i // 26) + chr(65 + i % 26)].width = max_len

    return output.getvalue()
