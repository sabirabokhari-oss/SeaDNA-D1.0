"""Run from this folder after installing copernicusmarine and configuring login."""
import json, calendar, re
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent
DATASET = 'METOFFICE-GLO-SST-L4-REP-OBS-SST'
REGIONS = [('abu-dhabi', 'Abu Dhabi', (51.65,54.8,24.2,24.85)),
           ('fujairah', 'Fujairah · East Coast', (56.4,56.65,25.0,25.6))]

def summarize(monthly):
    if monthly.shape != (9,12) or not np.isfinite(monthly).all() or monthly.min()<10 or monthly.max()>42:
        raise ValueError('Expected complete regional temperatures in Celsius')
    base = np.round(monthly[:7].mean(axis=0),1)
    return dict(base=base.tolist(), years=[[[float(t),round(float(t-b),1)] for t,b in zip(np.round(row,1),base)] for row in monthly[7:]])

def download(bounds):
    import copernicusmarine
    west,east,south,north=bounds
    ds=copernicusmarine.open_dataset(dataset_id=DATASET,variables=['analysed_sst'],
        minimum_longitude=west,maximum_longitude=east,minimum_latitude=south,maximum_latitude=north,
        start_datetime='2017-01-01T00:00:00',end_datetime='2025-12-31T23:59:59')
    try:
        a=ds.analysed_sst
        lat=next(d for d in a.dims if d in ('lat','latitude'))
        lon=next(d for d in a.dims if d in ('lon','longitude'))
        unit=a.attrs.get('units','').lower()
        if unit in ('k','kelvin'): a=a-273.15
        elif unit not in ('degree_celsius','degrees_celsius','celsius','degc'): raise ValueError(unit)
        daily=a.weighted(np.cos(np.deg2rad(a[lat]))).mean((lat,lon),skipna=True).load()
        dates=daily.time.values.astype('datetime64[D]')
        if not np.array_equal(dates,np.arange('2017-01-01','2026-01-01',dtype='datetime64[D]')) or not np.isfinite(daily.values).all():
            raise ValueError('Incomplete daily coverage')
        return daily.resample(time='MS').mean().values.astype(float).reshape(9,12)
    finally:
        ds.close()

if __name__=='__main__':
    data=dict(source='Copernicus Marine OSTIA',dataset=DATASET,baseline='2017–2023',years=[2024,2025],
        regions=[dict(id=i,name=n,bounds=b,**summarize(download(b))) for i,n,b in REGIONS])
    payload=json.dumps(data,ensure_ascii=False,allow_nan=False)
    page=ROOT/'index.html'
    html,count=re.subn(r'(<script id="sstBackup" type="application/json">).*?(</script>)',lambda m:m[1]+payload+m[2],page.read_text(encoding='utf-8'),flags=re.S)
    assert count==1
    (ROOT/'sst_grid.json').write_text(payload,encoding='utf-8')
    page.write_text(html,encoding='utf-8')
