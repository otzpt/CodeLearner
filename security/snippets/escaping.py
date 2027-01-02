import html

comment = '<script>alert("hi")</script>'    # what an attacker writes

# WRONG: the browser would run it.
#   page = "<p>" + comment + "</p>"

# RIGHT: < > & and quotes become codes that are only shown.
page = "<p>" + html.escape(comment) + "</p>"
print(page)
# In the browser, the same idea: element.textContent = comment, not innerHTML.
