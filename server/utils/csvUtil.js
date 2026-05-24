import { Parser } from 'json2csv';

export const createCsv = (data) => {
  const fields = [
    { label: 'Client Name', value: 'clientName' },
    { label: 'Company Name', value: 'companyName' },
    { label: 'Email', value: 'email' },
    { label: 'Phone', value: 'phone' },
    { label: 'Industry', value: 'industry' },
    { label: 'Source', value: 'source' },
    { label: 'Status', value: 'status' },
    { label: 'Assigned To', value: 'assignedTo.name' },
    { label: 'Deal Value', value: 'dealValue' },
    { label: 'Notes', value: 'notes' },
    { label: 'Created Date', value: 'createdDate' },
  ];
  const parser = new Parser({ fields });
  return parser.parse(data);
};
