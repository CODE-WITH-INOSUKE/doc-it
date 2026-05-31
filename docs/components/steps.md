!ICON=icon.svg
# Steps

Create numbered step-by-step guides with `>>>` blocks. Each `>>> Title` starts
a new step. Steps are automatically numbered.

## Syntax

```markdown
>>> Step one
Describe the first step here.
>>> Step two
Describe the second step.
Use any **markdown** inside.
>>> Step three
The final step `:tada:`
```

## Example

>>> Plan your content
Decide what pages you need. Sketch the structure of your documentation.
>>> Write markdown
Create `.md` files in the `docs/` folder. Use headings, lists, code blocks,
tables, and all the features Docs Maker supports.
>>> Run the build
Execute `npm run build` to generate the `dist/` folder. Fix any errors.
>>> Deploy
Upload the `dist/` folder to your hosting provider. Done! :rocket:

## Nesting

You can include any markdown inside a step, including code blocks, images,
tables, and even other Docs Maker components:

>>> With a code example
```python
def greet(name):
    print(f"Hello, {name}!")
```
>>> With a table
| Step | Status |
|------|--------|
| Plan | :white_check_mark: |
| Write | :white_check_mark: |
| Build | :white_check_mark: |
| Deploy | :hourglass_flowing_sand: |

## Tips

- Step titles should be short and descriptive
- Steps are numbered automatically starting from 1
- Each `>>>` block creates one step; consecutive `>>>` blocks form the group
- Content inside each step is rendered through `marked`
