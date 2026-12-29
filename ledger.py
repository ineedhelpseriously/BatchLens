from pathlib import Path
import json, re, urllib.request, urllib.parse, pymupdf
base='https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2018/UploadAlertsFiles/'
sources={'Jun 2024 NSQ':'NSQ ALERT FOR THE MONTH OF JUNE-2024.pdf','Jul 2024 NSQ':'NSQ ALERT FOR THE MONTH OF JUly-2024.pdf','Aug 2024 bulletin':'List of Drugs  declared as spurious.pdf','Jun 2025 spurious':'List of spurious Drugs June-2025.pdf'}
def pages():
    Path('cache').mkdir(exist_ok=True)
    for name,file in sources.items():
        url=base+urllib.parse.quote(file)
        path=Path('cache',name+'.pdf')
        if not path.exists(): urllib.request.urlretrieve(url,path)
        for page in pymupdf.open(path):
            for table in page.find_tables().tables:
                yield name,url,page.number+1,table.extract()
