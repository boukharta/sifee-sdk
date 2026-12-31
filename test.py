from sifee import compare, changes
rates = {'A': [2, 8], 'B': [3, 4]}
assert compare(rates, 10000, 5000) == [('B', .05), ('A', .06)]
assert compare(rates, 0, 0) == [('A', 0), ('B', 0)]
assert changes(rates, {'B':[2,6], 'C':[0,0]}) == {'B':(-1,2)}
for args in [(rates,-1,0),(rates,0,1.5),({'A':[0,float('nan')]},0,0),({'A':[-1,2]},1,0)]:
    try:
        compare(*args)
    except ValueError:
        continue
    raise AssertionError(args)
