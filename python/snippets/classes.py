class Animal:
    def __init__(self, name):       # runs for every new object
        self.name = name            # self is that object

    def speak(self):                # a method: self always comes first
        return f"{self.name} makes a sound"


class Dog(Animal):                  # has everything Animal has
    def __init__(self, name, age):
        super().__init__(name)      # runs Animal's __init__
        self.age = age

    def speak(self):                # replaces Animal's
        return f"{self.name} barks"


rex = Dog("Rex", 3)                 # no self here
print(rex.speak(), rex.age)
print(Animal("Cat").speak())
